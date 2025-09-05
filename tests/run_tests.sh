#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV="$SCRIPT_DIR/venv"

if [ ! -d "$VENV" ]; then
  echo "Виртуальное окружение не найдено. Запустите python -m venv tests/venv и установите зависимости."
  exit 1
fi

source "$VENV/bin/activate"
pytest "$SCRIPT_DIR" 