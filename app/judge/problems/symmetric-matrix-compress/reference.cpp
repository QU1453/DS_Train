// 对称矩阵按行优先只压下三角（含对角线），第 i 行前面有 i*(i+1)/2 个元素，
// 故 a[i][j] 存在 sa[i*(i+1)/2 + j]（i >= j，否则先交换 i、j）。
// 压缩 O(n^2)，单次查询 O(1)，空间从 n^2 降到 n(n+1)/2。
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    vector<vector<long long>> a(n, vector<long long>(n));
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j)
            cin >> a[i][j];

    int len = n * (n + 1) / 2;
    vector<long long> sa(len);
    for (int i = 0; i < n; ++i)
        for (int j = 0; j <= i; ++j)
            sa[i * (i + 1) / 2 + j] = a[i][j];

    for (int k = 0; k < len; ++k) {
        if (k) cout << ' ';
        cout << sa[k];
    }
    cout << "\n";

    int q;
    cin >> q;
    while (q--) {
        int i, j;
        cin >> i >> j;
        if (i < j) swap(i, j);        // 对称：a[i][j] = a[j][i]
        cout << sa[i * (i + 1) / 2 + j] << "\n";
    }
    return 0;
}
