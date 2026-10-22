// 删除串中所有出现在 remove 集合里的字符。
// 先建删除标记表 O(m)，再双指针原地压缩 O(n)，总时间 O(n + m)，额外空间 O(1)。
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string str, rem;
    if (!getline(cin, str)) return 0;
    getline(cin, rem);

    bool del[256] = {false};
    for (size_t i = 0; i < rem.size(); ++i)
        del[(unsigned char)rem[i]] = true;        // ① 建表 O(m)

    int k = 0;                                    // 写指针
    for (size_t i = 0; i < str.size(); ++i)       // ② 原地压缩 O(n)
        if (!del[(unsigned char)str[i]])
            str[k++] = str[i];

    str.resize(k);                                // ③ 截掉尾部多余字符
    cout << str << "\n";
    return 0;
}
