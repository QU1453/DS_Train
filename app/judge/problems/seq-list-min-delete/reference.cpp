// 顺序表删除最小值元素（王道经典算法）：用末尾元素填补被删位置，O(n)。
// 输入：n / n 个整数
// 输出：第 1 行被删最小值；第 2 行删除后的序列（空缺由原末位元素填补）
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    if (n == 0) {
        cout << "\n\n";
        return 0;
    }

    int mi = 0;
    for (int i = 1; i < n; ++i) {
        if (a[i] < a[mi]) mi = i;        // 严格小于：多个最小值时保留首个
    }
    long long mn = a[mi];
    a[mi] = a[n - 1];                    // 末位元素填补空位

    cout << mn << "\n";
    for (int i = 0; i < n - 1; ++i) {
        if (i) cout << ' ';
        cout << a[i];
    }
    cout << "\n";
    return 0;
}
