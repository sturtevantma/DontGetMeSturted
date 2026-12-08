// Runs Python away from the page, so a slow or endless loop never freezes it.
import { loadPyodide } from '/pyodide/pyodide.mjs';

let signal; // [0] = "an answer is ready", [1] = its length
let answer; // the bytes of the reader's answer
const send = (type, data) => postMessage({ type, data });

// Pauses Python until the reader presses Enter on the page.
function readLine() {
	if (!signal) throw new Error('input() is not available on this page');
	Atomics.store(signal, 0, 0);
	send('input');
	Atomics.wait(signal, 0, 0);
	return new TextDecoder().decode(answer.slice(0, signal[1]));
}

const setup = `
import builtins, sys

def _input(prompt=""):
    print(prompt, end="", flush=True)
    return _read_line()

builtins.input = _input
`;

const patchPlots = `
import base64, io, warnings
import matplotlib.pyplot as plt

# Harmless noise from this build of matplotlib
warnings.filterwarnings("ignore", message=r"The \\w+ parameter as float was deprecated")

def _show(*args, **kwargs):
    for number in plt.get_fignums():
        buffer = io.BytesIO()
        plt.figure(number).savefig(buffer, format="png", bbox_inches="tight", dpi=150)
        _send_image(base64.b64encode(buffer.getvalue()).decode())
    plt.close("all")

plt.show = _show
`;

async function start() {
	const py = await loadPyodide({
		env: { MPLBACKEND: 'Agg' },
		// NumPy, matplotlib and other packages are still downloaded from the CDN.
		// Keep this version the same as "pyodide" in package.json.
		packageBaseUrl: 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/',
	});
	for (const [name, set] of [['stdout', 'setStdout'], ['stderr', 'setStderr']]) {
		const decoder = new TextDecoder();
		py[set]({
			write: (bytes) => {
				send(name, decoder.decode(bytes, { stream: true }));
				return bytes.length;
			},
		});
	}
	py.globals.set('_read_line', readLine);
	py.runPython(setup);
	return py;
}

let ready;

onmessage = async ({ data }) => {
	if (data.buffer) {
		signal = new Int32Array(data.buffer, 0, 2);
		answer = new Uint8Array(data.buffer, 8);
	}
	let py;
	let scope;
	try {
		py = await (ready ??= start());
		await py.loadPackagesFromImports(data.code, { messageCallback: () => {} });
		scope = py.toPy({ __name__: '__main__' }); // every run starts fresh
		const usesPlots = 'matplotlib' in py.loadedPackages;
		if (usesPlots) {
			py.globals.set('_send_image', (image) => send('image', image));
			py.runPython(patchPlots);
		}
		send('running');
		await py.runPythonAsync(data.code, { globals: scope });
		if (usesPlots) py.runPython('_show()'); // plots left without plt.show()
	} catch (error) {
		// Hide Pyodide's own frames from the traceback.
		const text = String(error.message ?? error);
		const at = text.indexOf('File "<exec>"');
		send('stderr', at < 0 ? text : 'Traceback (most recent call last):\n  ' + text.slice(at));
	} finally {
		py?.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()');
		scope?.destroy();
		send('done');
	}
};
