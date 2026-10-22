// 求模式串 t 的 next 数组（约定 next[0] = -1）。
// next[j] = t[0..j-1] 的最长相同首尾真子串长度；O(m) 递推得到。
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string t;
    if (!(cin >> t)) return 0;

    int m = (int)t.size();
    vector<int> nxt(m, 0);
    nxt[0] = -1;

    int j = 0, k = -1;          // j: 正在算 next[j]；k: 当前尝试的前缀长度
    while (j < m - 1) {
        if (k == -1 || t[j] == t[k]) {
            j++;
            k++;
            nxt[j] = k;         // 前缀又能延长一位
        } else {
            k = nxt[k];         // 退而求其次，试更短的前缀
        }
    }

    for (int i = 0; i < m; ++i) {
        if (i) cout << ' ';
        cout << nxt[i];
    }
    cout << "\n";
    return 0;
}
