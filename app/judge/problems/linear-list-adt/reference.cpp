// 线性表基本操作（用顺序存储模拟）：按位取值 GetElem 与按值查找 LocateElem。
// 输入：n / n 个整数 / m / m 条指令（G pos 或 L val）
// 输出：每条指令一行结果，位置非法输出 ERROR
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    vector<long long> a;
    a.reserve(n > 0 ? n : 0);
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        a.push_back(x);
    }

    int m;
    cin >> m;
    while (m--) {
        string op;
        cin >> op;
        if (op == "G") {
            int pos;
            cin >> pos;
            if (pos >= 1 && pos <= (int)a.size()) {
                cout << a[pos - 1] << "\n";
            } else {
                cout << "ERROR\n";
            }
        } else {
            long long val;
            cin >> val;
            int idx = 0;                       // 未找到用 0 表示
            for (int i = 0; i < (int)a.size(); ++i) {
                if (a[i] == val) { idx = i + 1; break; }   // 返回首次出现的位序
            }
            cout << idx << "\n";
        }
    }
    return 0;
}
