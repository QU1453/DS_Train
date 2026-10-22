// 双链表（带头结点）：尾插建表、按位插入、按位删除，最后做正向与反向遍历。
// 输入：n / n 个整数（尾插） / m / m 条指令（I pos val、D pos，非法则忽略）
// 输出：第 1 行正向遍历序列；第 2 行反向遍历序列
#include <bits/stdc++.h>
using namespace std;

struct DNode {
    long long val;
    DNode* pre;
    DNode* next;
    explicit DNode(long long v) : val(v), pre(nullptr), next(nullptr) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    DNode* head = new DNode(0);      // 头结点
    DNode* tail = head;
    for (int i = 0; i < n; ++i) {    // 尾插法
        long long x;
        cin >> x;
        DNode* p = new DNode(x);
        p->pre = tail;
        tail->next = p;
        tail = p;
    }

    int len = n;
    int m;
    cin >> m;
    while (m--) {
        string op;
        cin >> op;
        if (op == "I") {
            int pos;
            long long v;
            cin >> pos >> v;
            if (pos < 1 || pos > len + 1) continue;   // 非法位置忽略
            DNode* pre = head;
            for (int i = 1; i < pos; ++i) pre = pre->next;
            DNode* p = new DNode(v);
            p->next = pre->next;                      // 四步指针修改
            p->pre = pre;
            if (pre->next) pre->next->pre = p;
            pre->next = p;
            ++len;
        } else {
            int pos;
            cin >> pos;
            if (pos < 1 || pos > len) continue;        // 非法位置忽略
            DNode* q = head->next;
            for (int i = 1; i < pos; ++i) q = q->next;
            q->pre->next = q->next;
            if (q->next) q->next->pre = q->pre;
            delete q;
            --len;
        }
    }

    // 正向遍历
    bool first = true;
    for (DNode* p = head->next; p; p = p->next) {
        if (!first) cout << ' ';
        cout << p->val;
        first = false;
    }
    cout << "\n";

    // 反向遍历：先定位最后一个结点，再沿 pre 指针回走
    DNode* last = head;
    for (DNode* p = head->next; p; p = p->next) last = p;
    first = true;
    for (DNode* p = last; p != head; p = p->pre) {
        if (!first) cout << ' ';
        cout << p->val;
        first = false;
    }
    cout << "\n";
    return 0;
}
