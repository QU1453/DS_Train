// 后缀表达式求值：遇到操作数入栈，遇到运算符弹出两个（先弹的是右操作数）。
// 时间 O(n)，空间 O(n)。
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string tok;
    stack<long long> st;

    while (cin >> tok) {
        if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
            long long b = st.top(); st.pop();     // 右操作数
            long long a = st.top(); st.pop();     // 左操作数
            if (tok == "+")      st.push(a + b);
            else if (tok == "-") st.push(a - b);
            else if (tok == "*") st.push(a * b);
            else                 st.push(a / b);  // 题目保证除数非 0
        } else {
            st.push(stoll(tok));
        }
    }

    cout << st.top() << "\n";
    return 0;
}
