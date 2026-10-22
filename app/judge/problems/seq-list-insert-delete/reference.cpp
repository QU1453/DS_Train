// 顺序表的按位插入与按位删除：插入合法区间 1..n+1，删除合法区间 1..n。
// 输入：n / n 个整数 / 插入 "i e" / 删除 "j"
// 输出：第 1 行插入后序列；第 2 行删除后序列；非法位置该行输出 ERROR 且序列不变
#include <bits/stdc++.h>
using namespace std;

static void printSeq(const vector<long long>& v) {
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) cout << ' ';
        cout << v[i];
    }
    cout << "\n";
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    int insPos;
    long long insVal;
    cin >> insPos >> insVal;
    int delPos;
    cin >> delPos;

    // 按位插入：i 必须在 1..n+1
    if (insPos >= 1 && insPos <= (int)a.size() + 1) {
        a.insert(a.begin() + (insPos - 1), insVal);
        printSeq(a);
    } else {
        cout << "ERROR\n";
    }

    // 按位删除：j 必须在 1..当前长度
    if (delPos >= 1 && delPos <= (int)a.size()) {
        a.erase(a.begin() + (delPos - 1));
        printSeq(a);
    } else {
        cout << "ERROR\n";
    }
    return 0;
}
