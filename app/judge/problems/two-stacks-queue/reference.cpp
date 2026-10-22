// 用两个栈实现队列：in 只管入队，out 只管出队。
// 只有 out 为空时才把 in 全部倒过去（反两次 = 正序），每个元素最多搬两次 → 均摊 O(1)。
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q;
    if (!(cin >> q)) return 0;

    stack<long long> in, out;

    while (q--) {
        string op;
        cin >> op;
        if (op == "push") {
            long long x;
            cin >> x;
            in.push(x);
        } else {
            if (out.empty()) {
                while (!in.empty()) {
                    out.push(in.top());
                    in.pop();
                }
            }
            if (out.empty()) {
                cout << "EMPTY\n";
            } else {
                cout << out.top() << "\n";
                out.pop();
            }
        }
    }
    return 0;
}
