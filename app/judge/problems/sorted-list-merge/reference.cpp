// 两个非递减有序顺序表的归并（双指针），结果仍非递减。
// 输入：n1 / 序列1 / n2 / 序列2
// 输出：合并后的非递减序列一行
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n1;
    if (!(cin >> n1)) return 0;
    vector<long long> a(n1);
    for (int i = 0; i < n1; ++i) cin >> a[i];

    int n2;
    cin >> n2;
    vector<long long> b(n2);
    for (int i = 0; i < n2; ++i) cin >> b[i];

    vector<long long> c;
    c.reserve(n1 + n2);

    int i = 0, j = 0;
    while (i < n1 && j < n2) {
        if (a[i] <= b[j]) c.push_back(a[i++]);   // <= 保证相等时先取表 1，结果稳定
        else c.push_back(b[j++]);
    }
    while (i < n1) c.push_back(a[i++]);
    while (j < n2) c.push_back(b[j++]);

    for (size_t k = 0; k < c.size(); ++k) {
        if (k) cout << ' ';
        cout << c[k];
    }
    cout << "\n";
    return 0;
}
