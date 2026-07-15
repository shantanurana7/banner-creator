# AI Generative Expand Models

This directory is the designated location for the AI models required for the "AI Expand Background" feature.

## Why are the models excluded?

The AI models are extremely large (e.g., 198MB) and exceed standard Git file size limits. To avoid bloating the repository and to remove the dependency on Git LFS, they are explicitly excluded from source control.

## Where to place them

After downloading the project, you must manually obtain and place the model files in this exact directory (`public/models/`).

Expected filenames:
- `lama_fp32.onnx`
- `outpaint-config.json`

Once these files are present, the application will automatically detect and load them.
