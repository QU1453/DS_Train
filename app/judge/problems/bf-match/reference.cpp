// 朴素模式匹配（Brute Force）：返回 T 在 S 中首次出现的 0 基下标，失败返回 -1。
// 最坏 O(n * m)：主串指针 i 每次失配都要回退到 i - j + 1。
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s, t;
    if (!(cin >> s)) return 0;
    if (!(cin >> t)) return 0;

    int n = (int)s.size(), m = (int)t.size();
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (s[i] == t[j]) {
            i++;
            j++;
        } else {
            i = i - j + 1;      // 先算新起点，再清 j（顺序不能反）
            j = 0;
        }
    }

    // j 走到 m 说明匹配成功，起点是 i - j
    cout << (j >= m ? i - j : -1) << "\n";
    return 0;
}
