// 单链表（带头结点）：头插法建表、按位查找 GetElem、按位插入 ListInsert、按位删除 ListDelete。
// 输入：n / n 个整数（头插法） / m / m 条指令（G pos、I pos val、D pos）
// 输出：每条指令一行结果（G 输出值或 ERROR；I/D 输出 OK 或 ERROR），最后一行输出最终链表
#include <bits/stdc++.h>
using namespace std;

struct Node {
    long long val;
    Node* next;
    explicit Node(long long v) : val(v), next(nullptr) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    Node* head = new Node(0);                 // 头结点，不存数据
    for (int i = 0; i < n; ++i) {             // 头插法：越后读入越靠前
        long long x;
        cin >> x;
        Node* p = new Node(x);
        p->next = head->next;
        head->next = p;
    }

    auto length = [&]() {
        int c = 0;
        for (Node* p = head->next; p; p = p->next) ++c;
        return c;
    };

    int m;
    cin >> m;
    while (m--) {
        string op;
        cin >> op;
        if (op == "G") {                      // 按位查找
            int pos;
            cin >> pos;
            Node* p = head->next;
            for (int i = 1; i < pos && p; ++i) p = p->next;
            if (pos >= 1 && p) cout << p->val << "\n";
            else cout << "ERROR\n";
        } else if (op == "I") {               // 按位插入
            int pos;
            long long v;
            cin >> pos >> v;
            if (pos < 1 || pos > length() + 1) { cout << "ERROR\n"; continue; }
            Node* pre = head;
            for (int i = 1; i < pos; ++i) pre = pre->next;
            Node* p = new Node(v);
            p->next = pre->next;              // 先接后断
            pre->next = p;
            cout << "OK\n";
        } else {                              // 按位删除
            int pos;
            cin >> pos;
            if (pos < 1 || pos > length()) { cout << "ERROR\n"; continue; }
            Node* pre = head;
            for (int i = 1; i < pos; ++i) pre = pre->next;
            Node* q = pre->next;
            pre->next = q->next;
            delete q;                         // 释放被删结点
            cout << "OK\n";
        }
    }

    bool first = true;
    for (Node* p = head->next; p; p = p->next) {
        if (!first) cout << ' ';
        cout << p->val;
        first = false;
    }
    cout << "\n";
    return 0;
}
