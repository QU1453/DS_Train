// 判断给定出栈序列是否可由 1..n 依次入栈得到。
// 贪心模拟：p 为下一个待压入的元素；当前要出栈的是 x，能压就压，压不动再比栈顶。
// 时间 O(n)，空间 O(n)。
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    stack<int> st;
    int p = 1;                       // 下一个待压入的元素
    bool ok = true;

    for (int i = 0; i < n; ++i) {
        while (st.empty() || st.top() != a[i]) {
            if (p > n) {             // 已经没有元素可压了
                ok = false;
                break;
            }
            st.push(p++);
        }
        if (!ok) break;
        st.pop();                    // 栈顶正好是 a[i]，弹出
    }

    cout << (ok ? "YES" : "NO") << "\n";
    return 0;
}
