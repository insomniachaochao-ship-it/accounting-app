from flask import Flask, render_template, request, jsonify
import sqlite3
from datetime import datetime
import os

app = Flask(__name__)
DATABASE = 'accounting.db'

def init_db():
    """初始化数据库"""
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            type TEXT NOT NULL,
            category TEXT NOT NULL,
            amount REAL NOT NULL,
            note TEXT
        )
    ''')
    conn.commit()
    conn.close()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/records', methods=['GET'])
def get_records():
    """获取所有记录"""
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    
    # 获取查询参数
    record_type = request.args.get('type')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    query = "SELECT * FROM records WHERE 1=1"
    params = []
    
    if record_type:
        query += " AND type = ?"
        params.append(record_type)
    if start_date:
        query += " AND date >= ?"
        params.append(start_date)
    if end_date:
        query += " AND date <= ?"
        params.append(end_date)
    
    query += " ORDER BY date DESC"
    
    c.execute(query, params)
    records = c.fetchall()
    conn.close()
    
    return jsonify([{
        'id': r[0],
        'date': r[1],
        'type': r[2],
        'category': r[3],
        'amount': r[4],
        'note': r[5]
    } for r in records])

@app.route('/api/records', methods=['POST'])
def add_record():
    """添加记录"""
    data = request.json
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute('''
        INSERT INTO records (date, type, category, amount, note)
        VALUES (?, ?, ?, ?, ?)
    ''', (data['date'], data['type'], data['category'], data['amount'], data.get('note', '')))
    conn.commit()
    record_id = c.lastrowid
    conn.close()
    return jsonify({'id': record_id, 'message': '添加成功'})

@app.route('/api/records/<int:record_id>', methods=['DELETE'])
def delete_record(record_id):
    """删除记录"""
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute("DELETE FROM records WHERE id = ?", (record_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': '删除成功'})

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """获取统计信息"""
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    
    # 总收入
    c.execute("SELECT COALESCE(SUM(amount), 0) FROM records WHERE type = 'income'")
    total_income = c.fetchone()[0]
    
    # 总支出
    c.execute("SELECT COALESCE(SUM(amount), 0) FROM records WHERE type = 'expense'")
    total_expense = c.fetchone()[0]
    
    # 结余
    balance = total_income - total_expense
    
    conn.close()
    
    return jsonify({
        'total_income': total_income,
        'total_expense': total_expense,
        'balance': balance
    })

if __name__ == '__main__':
    init_db()
    # 允许公网访问，使用 0.0.0.0
    app.run(host='0.0.0.0', port=8080, debug=True)
