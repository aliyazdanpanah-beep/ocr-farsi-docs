export type Block =
  | { t: "p"; text: string }
  | { t: "h3"; text: string }
  | { t: "code"; code: string; lang?: string; title?: string }
  | { t: "list"; items: string[] }
  | { t: "steps"; items: { title: string; text?: string; code?: string }[] }
  | { t: "table"; head: string[]; rows: string[][]; monoCols?: number[] }
  | { t: "note"; kind: "info" | "warn"; text: string }
  | { t: "pipeline" };

export type Page = {
  slug: string;
  group: string;
  title: string;
  nav: string;
  lead: string;
  blocks: Block[];
};

const TOML_TEMPLATE = `# ParsExtract configuration. Priority: CLI > this file > environment/.env > defaults.
# AI endpoints (URL, API key, model) are never read from this file; declare them in .env (AI_1_*, AI_2_*, ...).

[paths]
data_dir = "data"
output_dir = "output"
logs_dir = "logs"

[extraction]
languages = ["fa"]
max_file_size_mb = 200
max_pages = 2000
timeout_seconds = 120

[ocr]
providers = ["tesseract"]   # \`parsextract process --bina\` puts "bina" in front for one run
dpi = 300
compute_confidence = false  # extra pass; confidence stays null when false
# Optional Bina engine (CC BY-NC 4.0: NON-COMMERCIAL use only). Setup: docs/bina.md
# bina_model_dir = "models/bina"
# bina_reader = "reader.onnx"   # or "reader.int8.onnx" (faster, slightly less accurate)
# bina_single = false           # true = main detector only (about 2x faster, weaker on tables)
# bina_threads = 4

[ai]
enabled = false      # documents are only sent to external services when this is true
max_pages = 20
max_retries = 2
temperature = 0.0    # transcription should be deterministic
max_tokens = 4096    # per page; a reply cut at this limit is rejected
# Which models are used, and in which order, is decided by the AI_<n>_* slots in .env.

[validation]
min_chars = 20
min_page_chars = 10
max_empty_page_ratio = 0.3
max_invalid_char_ratio = 0.02
require_persian = false
min_persian_ratio = 0.3

[normalize]
spacing = "rules"    # off | rules | segment

[lexicon]
enabled = true
path = "lexicon/lexicon.sqlite"
learn_from = ["docx", "xlsx", "txt", "md"]
min_count = 2
min_words = 2000

[logging]
level = "INFO"`;

export const PAGES: Page[] = [
  // ───────────── Getting started ─────────────
  {
    slug: "overview",
    group: "Getting started",
    nav: "Overview",
    title: "Overview",
    lead: "Drop files into data/ and get one structured JSON per file in output/. Built for Persian, and designed as the first ingestion layer of RAG pipelines.",
    blocks: [
      { t: "h3", text: "How it works" },
      {
        t: "p",
        text: "Each file runs through a chain: native extraction, then local OCR, then an AI provider that only runs when you opt in. After every stage an independent validator accepts or rejects the output, and a rejected or failed stage falls through to the next one.",
      },
      { t: "pipeline" },
      {
        t: "list",
        items: [
          "One failing document never stops the run.",
          "Mixed PDFs are handled per page: only pages without text are sent to OCR.",
          "A document that already passed validation is never sent to an AI provider just because some pages stay empty (they may be blank).",
        ],
      },
      { t: "h3", text: "Supported formats" },
      {
        t: "table",
        head: ["Format", "Notes"],
        monoCols: [0],
        rows: [
          ["PDF", "Both text-based and scanned."],
          ["DOCX / XLSX", "Native extraction. Words are learned into the lexicon."],
          ["PPTX", "One page per slide: text (also inside groups), tables as `cell | cell` rows (structure in `meta.tables`) and speaker notes in `meta.notes`. Slide numbers, dates and footers are skipped. Picture-only slides have no text, and legacy .ppt is not supported."],
          ["TXT / MD / CSV", "Native extraction."],
          ["PNG / JPG / WebP / BMP", "OCR. Phone photos are turned upright by their EXIF orientation."],
          ["TIFF", "Multi-page TIFF is one document with one page per frame. 16-bit scans are scaled (not clipped) and transparent backgrounds become white."],
        ],
      },
      { t: "h3", text: "Privacy" },
      {
        t: "note",
        kind: "warn",
        text: "AI fallback is off by default. With `--ai` (or `ai.enabled = true`), pages that local extraction cannot read are sent to the endpoints you declared in `.env`. Every send is logged without content, and keys are redacted from logs.",
      },
    ],
  },
  {
    slug: "installation",
    group: "Getting started",
    nav: "Installation",
    title: "Installation",
    lead: "The base install covers native extraction. Everything else is an optional extra.",
    blocks: [
      { t: "note", kind: "info", text: "Since v1.1.1 the PyPI distribution is named `ocr-farsi` (it was `parsextract`). The Python package and the CLI command are still `parsextract`." },
      { t: "h3", text: "Base install" },
      { t: "p", text: "Native extraction for PDF, DOCX, XLSX, PPTX, TXT, MD and CSV:" },
      { t: "code", lang: "bash", code: "pip install ocr-farsi" },
      { t: "h3", text: "Optional extras" },
      {
        t: "code",
        lang: "bash",
        code: `pip install "ocr-farsi[ocr]"    # local OCR (pytesseract, Pillow, pypdfium2)
pip install "ocr-farsi[ai]"     # page rendering for AI providers (Pillow, pypdfium2)
pip install "ocr-farsi[bina]"   # optional Bina OCR engine (ONNX Runtime + model download step)`,
      },
      {
        t: "table",
        head: ["Extra", "Installs", "Note"],
        monoCols: [0],
        rows: [
          ["ocr", "Python OCR packages", "The Tesseract binary and Persian language data (fas) must be installed separately."],
          ["ai", "Page rendering tools", "Does not enable AI by itself. AI fallback is off until you turn it on."],
          ["bina", "Bina Python dependencies", "Model files are downloaded separately and are CC BY-NC 4.0 (non-commercial use only)."],
        ],
      },
      { t: "note", kind: "info", text: "Local OCR needs Tesseract on your system. See the Tesseract page for every platform." },
    ],
  },
  {
    slug: "quick-start",
    group: "Getting started",
    nav: "Quick start",
    title: "Quick start",
    lead: "From install to your first output in a handful of commands.",
    blocks: [
      {
        t: "steps",
        items: [
          { title: "Install", code: "pip install ocr-farsi" },
          { title: "Create the project layout", text: "Creates data/, output/, logs/ and config/ plus a sample config.", code: "parsextract init" },
          { title: "Verify your environment (optional)", code: "parsextract --version" },
          { title: "Put files in data/", code: "cp your-files/* data/" },
          { title: "Process", code: "parsextract process" },
          { title: "See the summary of the last run", code: "parsextract report" },
        ],
      },
      { t: "h3", text: "Common options" },
      {
        t: "code",
        lang: "bash",
        code: `parsextract process -v                 # verbose details
parsextract process --spacing rules    # off | rules | segment (default: rules)
parsextract process --bina             # optional Bina OCR (after setup)
parsextract process --ai               # enable AI fallback (sends pages to configured endpoints)`,
      },
      { t: "h3", text: "Persian spacing normalisation" },
      {
        t: "p",
        text: "Controlled by `[normalize] spacing` in the config or `--spacing` on the command line. `rules` (default) fixes half-spaces and punctuation spacing, `segment` additionally splits glued words with a built-in word list, and `off` keeps the previous behaviour. Every page preserves its pre-normalisation text in `text_raw`.",
      },
    ],
  },

  // ───────────── CLI ─────────────
  {
    slug: "cli",
    group: "CLI reference",
    nav: "Command overview",
    title: "Command overview",
    lead: "Everything is one command: parsextract. The CLI only parses arguments and calls the core, so there is no hidden logic.",
    blocks: [
      {
        t: "table",
        head: ["Command", "What it does"],
        monoCols: [0],
        rows: [
          ["parsextract init", "Create data/, output/, logs/ and a sample config."],
          ["parsextract process", "Scan the input folder and extract every supported file."],
          ["parsextract report", "Show the summary of the last run."],
          ["parsextract doctor", "Test your AI endpoints with one tiny synthetic image."],
          ["parsextract bina download", "Download the Bina model files."],
          ["parsextract bina check", "Show whether Bina is ready to run."],
          ["parsextract ai setup", "Interactive wizard that adds an AI endpoint to .env."],
          ["parsextract --version", "Print the version."],
        ],
      },
      { t: "h3", text: "Exit codes" },
      {
        t: "table",
        head: ["Code", "Meaning"],
        monoCols: [0],
        rows: [
          ["0", "Success."],
          ["1", "At least one document failed (process), or a check failed (doctor, bina check)."],
          ["2", "Usage or configuration error."],
          ["130", "Interrupted by the user (Ctrl+C)."],
        ],
      },
      { t: "h3", text: "Settings priority" },
      { t: "p", text: "Command-line arguments win over the config file, the config file wins over environment variables and .env, and those win over built-in defaults." },
    ],
  },
  {
    slug: "init",
    group: "CLI reference",
    nav: "init",
    title: "parsextract init",
    lead: "Creates the project layout. Anything that already exists is left alone.",
    blocks: [
      { t: "code", lang: "bash", code: "parsextract init [directory]" },
      { t: "table", head: ["Argument", "Description"], monoCols: [0], rows: [["directory", "Project directory (default: the current one)."]] },
      { t: "h3", text: "What it creates" },
      {
        t: "list",
        items: [
          "`data/`, `output/`, `logs/` and `config/` folders",
          "`config/parsextract.toml`: a sample configuration",
          "`.env.example`: a template for the AI slots",
          "`.env`, `output/*`, `logs/*`, `lexicon/*` and `models/*` appended to `.gitignore`, so keys and outputs stay out of git",
        ],
      },
      { t: "p", text: "If everything already exists, it tells you there is nothing to do." },
    ],
  },
  {
    slug: "process",
    group: "CLI reference",
    nav: "process",
    title: "parsextract process",
    lead: "The main command. It scans the input folder, runs each file through the extraction chain and writes one JSON per file.",
    blocks: [
      { t: "code", lang: "bash", code: "parsextract process [options]" },
      { t: "h3", text: "Options" },
      {
        t: "table",
        head: ["Option", "Description"],
        monoCols: [0],
        rows: [
          ["--config PATH", "Path to a TOML config file."],
          ["--data-dir DIR", "Input directory (default: data)."],
          ["--output-dir DIR", "Output directory (default: output)."],
          ["--logs-dir DIR", "Log directory (default: logs)."],
          ["-v, --verbose", "Show technical details, including why each stage was accepted or rejected."],
          ["--ai", "Enable AI fallback. Content is sent to external services."],
          ["--no-ai", "Disable AI fallback (overrides the config)."],
          ["--ai-only", "Use AI providers only. Native extraction and OCR are skipped."],
          ["--bina", "Read scans with the Bina OCR engine first (non-commercial licence). Tesseract is the fallback."],
          ["--no-lexicon", "Do not learn words or report lexicon coverage."],
          ["--spacing off|rules|segment", "Persian spacing normalisation."],
        ],
      },
      { t: "note", kind: "info", text: "`--ai`, `--no-ai` and `--ai-only` are mutually exclusive. `--bina` cannot be combined with `--ai-only`, because AI-only runs skip local OCR (exit code 2)." },
      { t: "h3", text: "Examples" },
      {
        t: "code",
        lang: "bash",
        code: `# Plain run
parsextract process

# Custom folders and full details
parsextract process --data-dir scans --output-dir json -v

# Scans first with Bina, Tesseract as the fallback
parsextract process --bina

# Turn the AI fallback on for this run only
parsextract process --ai

# Skip the lexicon and turn spacing normalisation off
parsextract process --no-lexicon --spacing off`,
      },
      { t: "h3", text: "Run log" },
      { t: "p", text: "Every run writes a JSON Lines file to the logs folder, named like run-20261212-094500.jsonl. When AI or Bina is enabled, a warning (the send targets or the non-commercial licence) is printed at the start of the run." },
      { t: "p", text: "The exit code is 1 if at least one document failed, and 2 if the input directory does not exist." },
    ],
  },
  {
    slug: "report",
    group: "CLI reference",
    nav: "report",
    title: "parsextract report",
    lead: "Reads the logs and shows the summary of the most recent run.",
    blocks: [
      { t: "code", lang: "bash", code: "parsextract report [--config PATH] [--logs-dir DIR]" },
      {
        t: "table",
        head: ["Option", "Description"],
        monoCols: [0],
        rows: [
          ["--config PATH", "Path to a config file."],
          ["--logs-dir DIR", "Log directory, if it differs from the default."],
        ],
      },
      { t: "note", kind: "info", text: "If nothing has run yet you get a “no previous run found” error. Run `parsextract process` first." },
    ],
  },
  {
    slug: "doctor",
    group: "CLI reference",
    nav: "doctor",
    title: "parsextract doctor",
    lead: "Checks the AI endpoints in .env before a real run. It sends one tiny synthetic image and no document data.",
    blocks: [
      { t: "code", lang: "bash", code: "parsextract doctor [--config PATH]" },
      { t: "h3", text: "Output" },
      {
        t: "table",
        head: ["Tag", "Meaning"],
        monoCols: [0],
        rows: [
          ["[OK]", "Connection, key and image input work."],
          ["[WARN]", "Something to look at, but the endpoint is still usable."],
          ["[FAIL]", "The endpoint does not work. Exit code 1."],
        ],
      },
      { t: "p", text: "For every slot it prints the name, host, model and response time in milliseconds." },
      { t: "note", kind: "warn", text: "This checks connectivity, key and image input only. Persian quality is not measured." },
      { t: "note", kind: "info", text: "Requires Pillow: `pip install \"ocr-farsi[ai]\"`. With no slot configured you get “no AI endpoint is configured” and exit code 2." },
    ],
  },
  {
    slug: "bina",
    group: "CLI reference",
    nav: "bina",
    title: "parsextract bina",
    lead: "Sets up and checks the optional Bina OCR engine. It is off by default and never bundled.",
    blocks: [
      { t: "note", kind: "warn", text: "The Bina model is released under CC BY-NC 4.0, which means non-commercial use only. Passing `--accept-license` confirms that you will use it that way." },
      {
        t: "steps",
        items: [
          { title: "Install the dependencies", code: 'pip install "ocr-farsi[bina]"' },
          { title: "Download the model", code: "parsextract bina download --accept-license" },
          { title: "Check that it is ready", code: "parsextract bina check" },
          { title: "Use it", text: "Bina is tried first and Tesseract is the automatic fallback.", code: "parsextract process --bina" },
        ],
      },
      { t: "h3", text: "bina download" },
      { t: "code", lang: "bash", code: "parsextract bina download [--config PATH] [--dir DIR] --accept-license" },
      {
        t: "table",
        head: ["Option", "Description"],
        monoCols: [0],
        rows: [
          ["--accept-license", "Required. Confirms non-commercial use. Without it nothing is downloaded (exit code 2)."],
          ["--dir DIR", "Target folder (default: ocr.bina_model_dir, i.e. models/bina)."],
          ["--config PATH", "Path to a config file."],
        ],
      },
      { t: "p", text: "The model (Bina 0.4 Microscopy) is pinned to one exact revision." },
      { t: "h3", text: "bina check" },
      { t: "code", lang: "bash", code: "parsextract bina check [--config PATH]" },
      { t: "p", text: "Prints [OK] when Bina is ready. Otherwise it prints [FAIL] with the reason and exits with code 1. Even then, `process --bina` still works and falls back to Tesseract." },
      { t: "h3", text: "When it falls back to Tesseract" },
      { t: "p", text: "When Bina is missing, fails, times out, or its output is rejected by the validator." },
      { t: "h3", text: "Related config keys" },
      {
        t: "table",
        head: ["Key in [ocr]", "Description"],
        monoCols: [0],
        rows: [
          ["bina_model_dir", "Model folder (default: models/bina)."],
          ["bina_reader", "reader.onnx, or reader.int8.onnx (faster, slightly less accurate)."],
          ["bina_single", "true = main detector only (about 2x faster, weaker on tables)."],
          ["bina_threads", "Number of threads."],
        ],
      },
    ],
  },
  {
    slug: "ai-setup",
    group: "CLI reference",
    nav: "ai setup",
    title: "parsextract ai setup",
    lead: "An interactive wizard that adds an AI endpoint to .env without ever echoing your key or putting it on the command line.",
    blocks: [
      { t: "code", lang: "bash", code: "parsextract ai setup" },
      { t: "h3", text: "What it asks" },
      {
        t: "list",
        items: [
          "API key (hidden while you type)",
          "Base URL",
          "Model name",
          "API style: openai or gemini",
          "An optional name used in logs",
        ],
      },
      { t: "p", text: "It shows a summary with the key masked and, after you confirm, adds the endpoint to .env using the same AI_<n>_* variables. Afterwards it can run the doctor check for the new endpoint only." },
      { t: "h3", text: "What it promises" },
      {
        t: "list",
        items: [
          "It never changes existing slots. The new endpoint takes the next free slot, so the fallback order stays as it was.",
          "Comments and unrelated variables in .env are preserved.",
          "The file is written atomically, with owner-only permissions where the OS supports it.",
        ],
      },
      { t: "note", kind: "warn", text: "The wizard needs a terminal. In CI or scripts, configure .env by hand, and never pass keys as command-line arguments." },
      { t: "p", text: "Press Ctrl+C to cancel. .env is left untouched and the exit code is 130." },
    ],
  },

  // ───────────── Configuration ─────────────
  {
    slug: "ai-endpoints",
    group: "Configuration",
    nav: "AI endpoints",
    title: "AI endpoints",
    lead: "The code knows no AI company or model. Each numbered slot in .env is one model, and the slot number is the fallback order.",
    blocks: [
      {
        t: "code",
        lang: "env",
        title: ".env",
        code: `AI_1_BASE_URL=https://api.groq.com/openai/v1
AI_1_API_KEY=...
AI_1_MODEL=<a vision-capable model of that service>

AI_2_BASE_URL=https://openrouter.ai/api/v1
AI_2_API_KEY=...
AI_2_MODEL=...`,
      },
      { t: "p", text: "If a model fails or its output is rejected, the next slot is tried." },
      { t: "h3", text: "Variables per slot" },
      {
        t: "table",
        head: ["Variable", "Description"],
        monoCols: [0],
        rows: [
          ["AI_<n>_BASE_URL", "Base URL of the service."],
          ["AI_<n>_API_KEY", "API key. A local server on localhost needs none."],
          ["AI_<n>_MODEL", "Model name. The model must accept images."],
          ["AI_<n>_STYLE", "openai (default) or gemini for Google's native API."],
          ["AI_<n>_NAME", "Optional label for logs (default: ai1, ai2, ...)."],
        ],
      },
      { t: "p", text: "Any service with an OpenAI-compatible chat API works: OpenAI, Groq, OpenRouter, Together, Ollama, vLLM and others." },
      { t: "note", kind: "info", text: "Run `parsextract doctor` before a real run, or use `parsextract ai setup` to configure a slot without editing the file by hand." },
      { t: "note", kind: "warn", text: "URL, key and model live only in `.env` or environment variables, never in the TOML file. Only enable AI for documents you are allowed to share with the configured provider." },
    ],
  },
  {
    slug: "config",
    group: "Configuration",
    nav: "Config file",
    title: "Config file",
    lead: "parsextract init creates a sample config/parsextract.toml; all accepted keys are shown below. Point to another file with --config.",
    blocks: [
      { t: "code", lang: "toml", title: "config/parsextract.toml", code: TOML_TEMPLATE },
      { t: "h3", text: "Sections" },
      {
        t: "table",
        head: ["Section", "Purpose"],
        monoCols: [0],
        rows: [
          ["[paths]", "Input, output and log folders."],
          ["[extraction]", "Languages and limits on file size, pages and time."],
          ["[ocr]", "OCR engine order, dpi and the Bina settings."],
          ["[ai]", "Whether AI is enabled, plus page, temperature and token limits."],
          ["[validation]", "The validator thresholds that decide whether a stage's output is accepted."],
          ["[normalize]", "Spacing mode: off, rules or segment."],
          ["[lexicon]", "The word-coverage dictionary."],
          ["[logging]", "Log level."],
        ],
      },
    ],
  },
  {
    slug: "lexicon",
    group: "Configuration",
    nav: "Lexicon",
    title: "Lexicon coverage",
    lead: "A measure of lexical validity for each document, not of its accuracy. It never changes the text and never decides acceptance.",
    blocks: [
      {
        t: "list",
        items: [
          "Words from natively read Word, Excel, text and Markdown files are learned automatically into lexicon/lexicon.sqlite (each file once, by SHA-256).",
          "Every other completed document (scanned PDF, image, AI output) gets a coverage figure: the share of its Persian words that the dictionary knows, plus the share of non-Persian letters.",
          "It is reported in the terminal and in the lexicon block of the JSON.",
          "Until the dictionary is large (below min_words) the percentage is flagged as unreliable.",
          "Nothing is auto-corrected.",
        ],
      },
      { t: "code", lang: "bash", code: "parsextract process --no-lexicon   # turn it off for one run" },
      { t: "note", kind: "info", text: "The dictionary is built from your own documents, so keep `lexicon/*` out of git. `parsextract init` already does that." },
    ],
  },

  // ───────────── Guides ─────────────
  {
    slug: "output",
    group: "Guides",
    nav: "Output",
    title: "Output format",
    lead: "Each input file produces one JSON file in output/ (schema 1.1).",
    blocks: [
      {
        t: "table",
        head: ["Field", "Meaning"],
        monoCols: [0],
        rows: [
          ["text_raw", "The page text before spacing normalisation."],
          ["confidence", "null unless the engine reports one."],
          ["internal_quality_score", "A heuristic, not accuracy."],
          ["lexicon", "The lexicon block: coverage for measured documents, or the words learned from a trusted native file."],
          ["meta.tables", "Table structure from PPTX slides."],
          ["meta.notes", "Speaker notes from PPTX slides."],
        ],
      },
      { t: "p", text: "The full schema is described in section 10.1 (Per-document JSON) of docs/ARCHITECTURE.md in the repository." },
      { t: "h3", text: "Known limitations" },
      {
        t: "list",
        items: [
          "PDFs whose text layer is stored in visual order: reversed words are detected and rejected, but a reversed word order is not.",
          "Real Persian OCR quality is unmeasured until the benchmark dataset (benchmarks/) exists.",
          "No parallel processing or resume yet.",
        ],
      },
    ],
  },
  {
    slug: "tesseract",
    group: "Guides",
    nav: "Install Tesseract",
    title: "Installing Tesseract",
    lead: "Scanned PDFs and images are read with Tesseract. Besides pip install \"ocr-farsi[ocr]\" you need the tesseract program on your PATH and the Persian language data (fas). English (eng) is optional but useful for mixed documents.",
    blocks: [
      { t: "note", kind: "info", text: "Text-only files (DOCX, XLSX, PPTX, TXT, MD, CSV, and PDFs that already contain text) work without Tesseract." },
      { t: "h3", text: "Linux" },
      {
        t: "code",
        lang: "bash",
        code: `# Debian / Ubuntu
sudo apt update
sudo apt install tesseract-ocr tesseract-ocr-fas tesseract-ocr-eng

# Fedora
sudo dnf install tesseract tesseract-langpack-fas tesseract-langpack-eng

# Arch
sudo pacman -S tesseract tesseract-data-fas tesseract-data-eng`,
      },
      { t: "h3", text: "macOS (Homebrew)" },
      { t: "code", lang: "bash", code: "brew install tesseract tesseract-lang" },
      { t: "p", text: "tesseract-lang contains the language data for all languages, including Persian (fas)." },
      { t: "h3", text: "Windows" },
      {
        t: "steps",
        items: [
          { title: "Install", text: "Install the Windows build from UB Mannheim.", code: "winget install UB-Mannheim.TesseractOCR" },
          { title: "Add Persian", text: "In the installer, open Additional language data and tick Persian (and English if you want it)." },
          { title: "Update PATH", text: "Add the install folder (by default C:\\Program Files\\Tesseract-OCR) to your PATH, then open a new terminal." },
        ],
      },
      { t: "h3", text: "Check that it works" },
      {
        t: "code",
        lang: "bash",
        code: `tesseract --version
tesseract --list-langs

pip install "ocr-farsi[ocr]"
parsextract init
# put a scanned PDF or an image into data/
parsextract process -v`,
      },
      { t: "p", text: "The language list must contain fas (and eng if you installed it). In the run summary, a scanned file should show OCR: 1." },
      { t: "h3", text: "Adding Persian by hand" },
      {
        t: "steps",
        items: [
          { title: "Find the data folder", text: "Run tesseract --list-langs. The first line shows the folder, for example /usr/share/tesseract-ocr/5/tessdata/ (Homebrew: $(brew --prefix)/share/tessdata)." },
          { title: "Download the data", text: "Get fas.traineddata from tessdata_fast (smaller and faster) or tessdata_best (slower, usually more accurate) and copy it into that folder. You may need sudo or administrator rights." },
          { title: "Confirm", text: "Run tesseract --list-langs again and make sure fas appears." },
        ],
      },
    ],
  },
  {
    slug: "troubleshooting",
    group: "Guides",
    nav: "Troubleshooting",
    title: "Troubleshooting",
    lead: "Common messages, what they mean and how to fix them.",
    blocks: [
      {
        t: "table",
        head: ["Symptom", "Meaning and fix"],
        monoCols: [0],
        rows: [
          ["tesseract binary not found on PATH", "Tesseract is not installed or its folder is not in PATH. Reinstall, fix PATH and open a new terminal."],
          ["missing tesseract language data: fas", "The program is installed but Persian data is missing. Install the fas package or add fas.traineddata by hand."],
          ["pytesseract is not installed", 'Run pip install "ocr-farsi[ocr]".'],
          ["OCR is skipped and the document goes to the next stage", "Run parsextract process -v to see the reason for each stage."],
          ["Bina is not ready ... / Bina falls back to Tesseract", "Run parsextract bina check, then parsextract bina download --accept-license if needed."],
          ["AI fallback does nothing", "AI is off by default. Configure endpoints in .env and run with --ai (or set ai.enabled = true)."],
          ["AI slot ... is incomplete", "Check the named AI_<n>_* variables in .env, or run parsextract ai setup."],
        ],
      },
    ],
  },
  {
    slug: "release",
    group: "Guides",
    nav: "Release 1.1.3",
    title: "Release 1.1.3",
    lead: "The latest published release of the repository, dated 2026-12-12. It corrects the package version metadata so the installed CLI reports the right version.",
    blocks: [
      { t: "h3", text: "Fixed" },
      {
        t: "list",
        items: [
          "Corrected the version in the package metadata (`pyproject.toml`) and in the Python package (`parsextract.__version__`).",
          "The installed CLI now reports the correct version: `parsextract --version` prints `parsextract 1.1.3`.",
        ],
      },
      {
        t: "note",
        kind: "info",
        text: "Source: GitHub PR #22. Release page: `https://github.com/aliyazdanpanah-beep/ocr-farsi/releases/tag/v1.1.3`.",
      },
      {
        t: "code",
        lang: "bash",
        code: `pip install --upgrade ocr-farsi
parsextract --version`,
      },
      { t: "h3", text: "Earlier release: v1.1.1 (historical)" },
      { t: "p", text: "These changes shipped in v1.1.1, not in v1.1.3, and remain in effect:" },
      {
        t: "list",
        items: [
          "Renamed the PyPI distribution package from `parsextract` to `ocr-farsi`.",
          "Updated installation commands to use `pip install ocr-farsi`.",
          "Kept the Python package name and CLI command as `parsextract`.",
        ],
      },
    ],
  },
];

export const GROUPS = ["Getting started", "CLI reference", "Configuration", "Guides"] as const;

export function getPage(slug: string): Page | undefined {
  return PAGES.find((p) => p.slug === slug);
}

export function getNeighbors(slug: string): { prev?: Page; next?: Page } {
  const i = PAGES.findIndex((p) => p.slug === slug);
  return { prev: i > 0 ? PAGES[i - 1] : undefined, next: i >= 0 && i < PAGES.length - 1 ? PAGES[i + 1] : undefined };
}
