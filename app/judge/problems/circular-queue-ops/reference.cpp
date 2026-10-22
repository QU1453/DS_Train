// 循环队列（牺牲一个单元区分空/满）的入队、出队模拟。
// 判满 (rear + 1) % M == front；判空 front == rear；指针移动一律取模。
// 每个操作 O(1)，总时间 O(q)，空间 O(M)。
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int M, q;
    if (!(cin >> M)) return 0;
    cin >> q;

    vector<int> Q(M, 0);
    int front = 0, rear = 0;

    while (q--) {
        string op;
        cin >> op;
        if (op == "in") {
            int x;
            cin >> x;
            if ((rear + 1) % M == front) {
                cout << "FULL\n";
            } else {
                Q[rear] = x;
                rear = (rear + 1) % M;
                cout << "OK\n";
            }
        } else {
            if (front == rear) {
                cout << "EMPTY\n";
            } else {
                cout << Q[front] << "\n";
                front = (front + 1) % M;
            }
        }
    }

    cout << "front=" << front << ", rear=" << rear << "\n";
    return 0;
}
