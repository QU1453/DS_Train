"""判题子系统（父进程 = Qt，子进程 = 纯 Python）。

* :mod:`app.judge.launcher` - GUI 侧使用的 QProcess 启动器
* :mod:`app.judge.runner`   - 无窗口的子进程（编译并运行学生代码）
* :mod:`app.judge.sandbox`  - Job Object / 临时目录工具

答题语言为 **C++**：子进程用 g++ 编译学生代码，再把每个用例的
stdin 喂给编译产物、比对 stdout。因此这里额外提供编译器发现逻辑。
"""

from __future__ import annotations

import os
import shutil
import sys
from glob import glob

# 学生代码必须静态链接：MinGW 动态链接时 PATH 上冲突的 libstdc++-6.dll
# 会让子进程以 0xC0000005（访问违例）崩溃。
CXX_FLAGS = [
    "-std=c++17",
    "-O2",
    "-static",
    "-static-libgcc",
    "-static-libstdc++",
]

# 常见 MinGW-w64 / MSYS2 安装位置（g++ 已在 PATH 时无需这些）。
_CANDIDATES = [
    r"D:\Users\13310\Desktop\desktop_folder\SpeDouInPro\mingw64\bin\g++.exe",
    r"D:\Users\13310\Desktop\desktop_folder\SpeDouInPro\MinGW\bin\g++.exe",
    r"C:\mingw64\bin\g++.exe",
    r"C:\msys64\mingw64\bin\g++.exe",
    r"C:\ProgramData\mingw64\mingw64\bin\g++.exe",
]


def problems_dir(app_root: str) -> str:
    return os.path.join(app_root, "app", "judge", "problems")


def problem_spec_path(app_root: str, problem_id: str) -> str:
    """校验题目 id 后解析 ``<problems>/<id>/spec.json``。"""
    if not problem_id or any(c not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-" for c in problem_id):
        raise ValueError(f"非法题目 id：{problem_id!r}")
    return os.path.join(problems_dir(app_root), problem_id, "spec.json")


def compiler_path(resource_root: str | None = None) -> str | None:
    """定位 g++：环境变量 → 随包 tools/ → 常见安装位置 → PATH。"""
    for key in ("DS_TRAIN_CXX", "CXX", "GXX"):
        cand = os.environ.get(key)
        if cand and os.path.isfile(cand):
            return cand

    if resource_root:
        for rel in (r"tools\mingw64\bin\g++.exe", r"tools\bin\g++.exe"):
            cand = os.path.join(resource_root, rel)
            if os.path.isfile(cand):
                return cand

    for cand in _CANDIDATES:
        if os.path.isfile(cand):
            return cand

    found = shutil.which("g++")
    if found:
        return found

    for pattern in (r"C:\mingw*\bin\g++.exe", r"C:\msys64\*\bin\g++.exe"):
        hits = sorted(glob(pattern))
        if hits:
            return hits[0]
    return None


def compile_command(compiler: str, source: str, output: str) -> list[str]:
    """构造一次静态链接的编译命令。"""
    return [compiler, *CXX_FLAGS, source, "-o", output]


def build_command(app_root: str, frozen: bool, spec_path: str, solution_path: str) -> list[str]:
    """重新进入本程序的无窗口判题模式。

    打包版复用 exe 自身；开发态走 ``app/main.py``，保证两种方式执行同一段
    ``--judge`` 分支。``--root`` 让子进程能定位随包的 g++（tools/mingw64）。
    """
    tail = ["--judge", "--problem", spec_path, "--solution", solution_path, "--root", app_root]
    if frozen:
        return [sys.executable, *tail]
    entry = os.path.join(app_root, "app", "main.py")
    return [sys.executable, entry, *tail]
