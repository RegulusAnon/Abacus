"""Abacus launcher.

Builds a single-file Windows executable with PyInstaller. On first run (and
whenever the bundled version changes) it copies the app to a persistent folder
under %LOCALAPPDATA% and opens it in the default browser. If no browser can be
launched it tries Edge, Chrome and Firefox, then shows a message box. The
process exits immediately; the app stays on disk and keeps working without the exe.
"""

import os
import shutil
import subprocess
import sys
import traceback
import webbrowser

APP_NAME = "Abacus"
APP_DIR_NAME = "Abacus"
VERSION = "0.2.0"


def bundled_source_dir():
    if getattr(sys, "frozen", False):
        return os.path.join(sys._MEIPASS, "calculator-pro")
    return os.path.dirname(os.path.abspath(__file__))


def destination_dir():
    base = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
    return os.path.join(base, APP_DIR_NAME)


def install(source, destination):
    os.makedirs(destination, exist_ok=True)
    for name in os.listdir(source):
        src = os.path.join(source, name)
        dst = os.path.join(destination, name)
        if os.path.isdir(src):
            shutil.copytree(src, dst, dirs_exist_ok=True)
        else:
            shutil.copy2(src, dst)


def current_version(destination):
    marker = os.path.join(destination, ".build-version")
    try:
        with open(marker, encoding="utf-8") as handle:
            return handle.read().strip()
    except OSError:
        return ""


def open_in_browser(url):
    if webbrowser.open(url):
        return "default browser"
    for exe in ("msedge", "chrome", "firefox"):
        try:
            subprocess.Popen([exe, url])
            return exe
        except OSError:
            continue
    try:
        os.startfile(url)
        return "os.startfile"
    except Exception:
        pass
    return ""


def notify_error(message):
    try:
        import ctypes
        ctypes.windll.user32.MessageBoxW(0, message, APP_NAME, 0x10)
    except Exception:
        pass


def main():
    source = bundled_source_dir()
    destination = destination_dir()
    index = os.path.join(destination, "index.html")

    if not os.path.isfile(index) or current_version(destination) != VERSION:
        install(source, destination)
        with open(os.path.join(destination, ".build-version"), "w", encoding="utf-8") as handle:
            handle.write(VERSION + "\n")

    url = "file:///" + os.path.join(destination, "index.html").replace("\\", "/")
    method = open_in_browser(url)
    with open(os.path.join(destination, "launcher.log"), "a", encoding="utf-8") as handle:
        handle.write("v" + VERSION + " " + url + " method=" + method + "\n")

    if not method:
        notify_error(
            APP_NAME + " could not open a browser.\n\n" + url +
            "\n\nCopy this path and open it in a browser manually."
        )


if __name__ == "__main__":
    try:
        main()
    except Exception:
        try:
            log_path = os.path.join(os.path.dirname(sys.executable), "launcher-error.log")
            with open(log_path, "a", encoding="utf-8") as handle:
                handle.write(traceback.format_exc() + "\n")
        except Exception:
            pass
        notify_error(APP_NAME + " hit an error:\n\n" + traceback.format_exc())
        raise