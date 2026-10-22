"""判题子进程：用 g++ 编译并运行一份 C++ 学生代码。

父进程（:mod:`app.judge.launcher`）以如下形式调用::

    <python|DS_Train.exe> --judge --problem <spec.json> --solution <solution.cpp> [--root <项目根>]

它不导入 Qt。结果以「一行一个 JSON 对象」的形式从 stdout 流出，父进程据此
实时渲染，并通过杀死本进程来强制整体超时。

判题模型（标准 OJ 风格）
------------------------
1. 用 g++ 把 ``solution.cpp`` **静态链接**编译成可执行文件；
2. 逐个用例把 ``case["input"]`` 写入子进程 stdin，收集 stdout / stderr；
3. 按 ``compare`` 模式比对输出：

   * ``tokens``    - 按空白切分的 token 序列相同（最常用，容忍换行/空格差异）
   * ``exact``     - 规范化（去行尾空格、去尾部空行）后的整段文本相同
   * ``unordered`` - token 集合相同（不计顺序）
   * ``numeric``   - token 一一对应且数值之差不超过 ``tol``

题面 ``spec.json`` 结构::

    {
      "id": "list-reverse",
      "title": "单链表就地逆置",
      "kind": "deterministic",
      "compare": "tokens",
      "tol": 1e-6,
      "time_limit_sec": 5.0,
      "cases": [{"name": "示例", "input": "...", "expected": "..."}]
    }
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
if __package__ in (None, ""):  # 被冻结的 exe 当脚本执行
    sys.path.insert(0, os.path.dirname(os.path.dirname(_HERE)))

from app.judge import compile_command, compiler_path  # noqa: E402

_COMPILE_TIMEOUT = 60.0
_DEFAULT_CASE_TIMEOUT = 5.0
_MAX_SHOWN = 600  # 回传给前端展示的文本上限

# Windows 上几个常见的异常退出码（subprocess 返回的是无符号值）。
_EXIT_HINTS = {
    3221225477: "访问违例（0xC0000005）——常见于递归过深或空指针解引用",
    3221225725: "栈溢出（0xC00000FD）",
    3221225620: "整数除零（0xC0000094）",
}


def _emit(obj: dict) -> None:
    sys.stdout.write(json.dumps(obj, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def _ensure_std_streams() -> None:
    """保证 ``sys.stdout`` / ``sys.stderr`` 是可写的文本流。

    PyInstaller ``--windowed`` 构建没有自己的控制台，CPython 可能把
    ``sys.stdout`` 留成 ``None``。判题协议要往 stdout 逐行写 JSON，所以这里
    重新绑定到父进程继承的文件句柄（launcher 总是传管道），确实没有时才退回
    空设备。
    """
    for fd, name in ((1, "stdout"), (2, "stderr")):
        if getattr(sys, name, None) is not None:
            continue
        try:
            os.fstat(fd)
        except OSError:
            stream = open(os.devnull, "w", encoding="utf-8")  # noqa: SIM115
        else:
            stream = open(fd, "w", encoding="utf-8", buffering=1, closefd=False)  # noqa: SIM115
        setattr(sys, name, stream)
    if getattr(sys, "stdin", None) is None:
        try:
            sys.stdin = open(os.devnull, "r", encoding="utf-8")  # noqa: SIM115
        except OSError:
            pass


def _infer_root() -> str:
    """推断项目根目录（用于定位随包的 g++）。"""
    if getattr(sys, "frozen", False):
        return os.path.dirname(os.path.abspath(sys.executable))
    return os.path.dirname(os.path.dirname(_HERE))


# ---------------------------------------------------------------------------
# 比较
# ---------------------------------------------------------------------------
def _as_text(value) -> str:
    if isinstance(value, str):
        return value
    if value is None:
        return ""
    try:
        return json.dumps(value, ensure_ascii=False)
    except (TypeError, ValueError):
        return str(value)


def _norm_text(value) -> str:
    """去掉行尾空白与尾部空行，统一换行符。"""
    text = _as_text(value).replace("\r\n", "\n").replace("\r", "\n")
    lines = [ln.rstrip() for ln in text.split("\n")]
    while lines and not lines[-1]:
        lines.pop()
    return "\n".join(lines)


def _tokens(value) -> list[str]:
    return _norm_text(value).split()


def _clip(text: str, limit: int = _MAX_SHOWN) -> str:
    if len(text) <= limit:
        return text
    return text[:limit] + f"\n…（共 {len(text)} 字符，已截断）"


def _compare(got, expected, mode: str, tol: float) -> tuple[bool, str]:
    g, e = _norm_text(got), _norm_text(expected)
    if mode == "unordered":
        ok = sorted(_tokens(g)) == sorted(_tokens(e))
        return ok, "" if ok else f"期望（不计顺序）{_clip(e)}，实际 {_clip(g)}"
    if mode == "numeric":
        gt, et = _tokens(g), _tokens(e)
        if len(gt) != len(et):
            return False, f"期望 {len(et)} 个数值，实际 {len(gt)} 个：{_clip(g)}"
        for x, y in zip(gt, et):
            try:
                if abs(float(x) - float(y)) > tol:
                    return False, f"期望 {_clip(e)}（容差 {tol}），实际 {_clip(g)}"
            except ValueError:
                return False, f"输出含非数值内容：{_clip(g)}"
        return True, ""
    if mode == "tokens":
        ok = _tokens(g) == _tokens(e)
        return ok, "" if ok else f"期望 {_clip(e)}，实际 {_clip(g)}"
    ok = g == e
    return ok, "" if ok else f"期望 {_clip(e)}，实际 {_clip(g)}"


# ---------------------------------------------------------------------------
# 编译 / 运行
# ---------------------------------------------------------------------------
def _compile(solution_path: str, root: str, workdir: str) -> dict:
    """静态链接编译学生代码，返回 ``{"exe": ..., "error": ..., "warn": ...}``。"""
    compiler = compiler_path(root)
    if not compiler:
        return {
            "exe": None,
            "error": "未找到 g++ 编译器。请安装 MinGW-w64，或设置环境变量 DS_TRAIN_CXX 指向 g++.exe。",
            "warn": "",
        }
    exe_path = os.path.join(workdir, "solution.exe")
    cmd = compile_command(compiler, solution_path, exe_path)
    try:
        proc = subprocess.run(
            cmd, stdin=subprocess.DEVNULL, capture_output=True, timeout=_COMPILE_TIMEOUT
        )
    except subprocess.TimeoutExpired:
        return {"exe": None, "error": f"编译超时（超过 {_COMPILE_TIMEOUT:.0f} 秒）。", "warn": ""}
    except OSError as exc:
        return {"exe": None, "error": f"无法启动编译器：{exc}", "warn": ""}

    warn = proc.stderr.decode("utf-8", errors="replace").strip()
    if proc.returncode != 0 or not os.path.isfile(exe_path):
        return {
            "exe": None,
            "error": warn or f"编译失败（g++ 退出码 {proc.returncode}）。",
            "warn": "",
        }
    return {"exe": exe_path, "error": "", "warn": warn}


def _run_case(exe_path: str, case_input, timeout: float, workdir: str) -> dict:
    """把用例输入喂给编译产物，返回 ``{"out","err","msg"}``（msg 非空即失败）。"""
    try:
        proc = subprocess.run(
            [exe_path],
            input=_as_text(case_input).encode("utf-8"),
            capture_output=True,
            timeout=timeout,
            cwd=workdir,
        )
    except subprocess.TimeoutExpired as exc:
        partial = (exc.stdout or b"").decode("utf-8", errors="replace")
        return {"out": partial, "err": "", "msg": f"运行超时（超过 {timeout:.1f} 秒）"}
    except OSError as exc:
        return {"out": "", "err": "", "msg": f"无法运行程序：{exc}"}

    out = proc.stdout.decode("utf-8", errors="replace")
    err = proc.stderr.decode("utf-8", errors="replace")
    msg = ""
    if proc.returncode != 0:
        hint = _EXIT_HINTS.get(proc.returncode, "")
        msg = f"程序异常退出（退出码 {proc.returncode}）"
        if hint:
            msg += f"：{hint}"
    return {"out": out, "err": err, "msg": msg}


# ---------------------------------------------------------------------------
# deterministic
# ---------------------------------------------------------------------------
def judge_deterministic(spec: dict, solution_path: str, root: str, workdir: str) -> dict:
    cases = spec.get("cases", [])
    default_mode = spec.get("compare", "tokens")
    tol = float(spec.get("tol", 1e-6))
    case_timeout = float(spec.get("time_limit_sec", spec.get("case_timeout_sec", _DEFAULT_CASE_TIMEOUT)))

    comp = _compile(solution_path, root, workdir)
    if comp["error"]:
        _emit({"type": "debug", "trace": comp["error"]})
        return {
            "verdict": "error",
            "score": 0,
            "summary": "编译失败：请根据下方编译器输出修改代码。",
            "cases": [],
        }

    exe_path = comp["exe"]
    results = []
    passed = 0
    fail_fast = bool(spec.get("fail_fast", True))
    stopped = False
    for i, case in enumerate(cases):
        name = case.get("name", f"用例 {i + 1}")
        expected = case.get("expected", "")
        if stopped:
            # 前一个用例超时/崩溃（死循环、空指针等），后面的用例几乎必然同样失败，
            # 直接标记为未执行，省掉每个用例一份超时等待。
            item = {
                "index": i,
                "name": name,
                "ok": False,
                "msg": "未执行（前一个用例超时或崩溃，已提前结束）",
                "expected": _clip(_norm_text(expected)),
                "got": "",
            }
            results.append(item)
            _emit({"type": "case_result", **item})
            continue
        mode = case.get("compare", default_mode)
        per = float(case.get("time_limit_sec", case_timeout))
        _emit({"type": "case_start", "index": i, "name": name})
        res = _run_case(exe_path, case.get("input", ""), per, workdir)
        if res["msg"]:
            ok, msg = False, res["msg"]
            if fail_fast:
                stopped = True
        else:
            ok, msg = _compare(res["out"], expected, mode, tol)
        if ok:
            passed += 1
        item = {
            "index": i,
            "name": name,
            "ok": ok,
            "msg": msg,
            "expected": _clip(_norm_text(expected)),
            "got": _clip(_norm_text(res["out"])),
        }
        results.append(item)
        _emit({"type": "case_result", **item})
        if res["err"].strip():
            _emit({"type": "case_trace", "index": i, "line": "stderr: " + _clip(res["err"], 400)})

    total = len(cases) or 1
    score = round(100.0 * passed / total)
    verdict = "pass" if cases and passed == len(cases) else "fail"
    if verdict == "pass":
        summary = f"全部 {len(cases)} 个用例通过。"
    else:
        summary = f"通过 {passed}/{len(cases)} 个用例。"
        if stopped and passed + 1 < len(cases):
            summary = summary[:-1] + "（超时/崩溃后已提前结束）。"
    return {"verdict": verdict, "score": score, "summary": summary, "cases": results}


# ---------------------------------------------------------------------------
def main(argv: list[str] | None = None) -> int:
    _ensure_std_streams()
    parser = argparse.ArgumentParser(prog="DS_Train --judge")
    parser.add_argument("--judge", action="store_true")
    parser.add_argument("--problem", required=True)
    parser.add_argument("--solution", required=True)
    parser.add_argument("--root", default="")
    args = parser.parse_args(argv[1:] if argv is not None else None)

    try:
        with open(args.problem, "r", encoding="utf-8") as fh:
            spec = json.load(fh)
    except Exception as exc:  # noqa: BLE001
        _emit({"type": "done", "verdict": "error", "score": 0, "summary": f"题面读取失败：{exc}"})
        return 2

    solution_path = os.path.abspath(args.solution)
    workdir = os.path.dirname(solution_path)
    root = args.root or _infer_root()

    kind = spec.get("kind", "deterministic")
    _emit({"type": "start", "problem": spec.get("id"), "kind": kind, "title": spec.get("title")})

    try:
        if kind == "concurrency":
            payload = {
                "verdict": "error",
                "score": 0,
                "summary": "C++ 判题只支持确定性的 stdin/stdout 用例（kind=deterministic）。",
                "cases": [],
            }
        else:
            payload = judge_deterministic(spec, solution_path, root, workdir)
    except Exception as exc:  # noqa: BLE001
        import traceback

        _emit({"type": "done", "verdict": "error", "score": 0, "summary": f"判题器内部错误：{exc}"})
        _emit({"type": "debug", "trace": traceback.format_exc()})
        return 3

    _emit({"type": "done", **payload})
    return 0


if __name__ == "__main__":
    sys.exit(main())
