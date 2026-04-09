#!/bin/bash

# Register evaluate CLI with opencli

EVALUATE_CLI_PATH="/home/anak/dev/evaluate-cli"

echo "Registering evaluate CLI with opencli..."

# Create symlink in a location that's in PATH
if [ ! -L "/home/anak/.local/bin/evaluate" ]; then
  ln -s "$EVALUATE_CLI_PATH/bin/evaluate.mjs" /home/anak/.local/bin/evaluate
  echo "Created symlink: /home/anak/.local/bin/evaluate"
fi

# Register with opencli (if opencli is available)
if command -v opencli &> /dev/null; then
  opencli register "$EVALUATE_CLI_PATH/evaluate-opencli.json"
  echo "Registered with opencli"
else
  echo "opencli not found - manual registration may be needed"
fi

echo "Registration complete!"
echo ""
echo "Test the CLI with:"
echo "  evaluate --help"
echo "  echo 'Test content' | evaluate blog"
echo ""
echo "Integration with blog CLI:"
echo "  blog sync --id xyz | evaluate blog --save-trace"