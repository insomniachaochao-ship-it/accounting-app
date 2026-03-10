// 设置默认日期为今天
document.getElementById('date').valueAsDate = new Date();

// 类型改变时更新分类选项
document.getElementById('type').addEventListener('change', function() {
    const categorySelect = document.getElementById('category');
    const type = this.value;
    
    categorySelect.innerHTML = '';
    
    if (type === 'income') {
        const incomeCategories = ['工资', '奖金', '投资', '兼职', '其他'];
        incomeCategories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categorySelect.appendChild(option);
        });
    } else {
        const expenseCategories = ['餐饮', '交通', '购物', '娱乐', '居住', '医疗', '教育', '其他'];
        expenseCategories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categorySelect.appendChild(option);
        });
    }
});

// 表单提交
document.getElementById('record-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const data = {
        date: document.getElementById('date').value,
        type: document.getElementById('type').value,
        category: document.getElementById('category').value,
        amount: parseFloat(document.getElementById('amount').value),
        note: document.getElementById('note').value
    };
    
    try {
        const response = await fetch('/api/records', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('添加成功！');
            document.getElementById('record-form').reset();
            document.getElementById('date').valueAsDate = new Date();
            loadRecords();
            loadStats();
        } else {
            alert('添加失败，请重试');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('网络错误，请检查连接');
    }
});

// 加载记录
async function loadRecords() {
    const type = document.getElementById('filter-type').value;
    const startDate = document.getElementById('filter-start').value;
    const endDate = document.getElementById('filter-end').value;
    
    let url = '/api/records?';
    if (type) url += `type=${type}&`;
    if (startDate) url += `start_date=${startDate}&`;
    if (endDate) url += `end_date=${endDate}&`;
    
    try {
        const response = await fetch(url);
        const records = await response.json();
        
        const tbody = document.getElementById('records-body');
        const emptyMessage = document.getElementById('empty-message');
        
        if (records.length === 0) {
            tbody.innerHTML = '';
            emptyMessage.style.display = 'block';
            return;
        }
        
        emptyMessage.style.display = 'none';
        tbody.innerHTML = records.map(record => `
            <tr>
                <td>${record.date}</td>
                <td class="type-${record.type}">${record.type === 'income' ? '收入' : '支出'}</td>
                <td>${record.category}</td>
                <td>¥${record.amount.toFixed(2)}</td>
                <td>${record.note || '-'}</td>
                <td>
                    <button class="btn-delete" onclick="deleteRecord(${record.id})">删除</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

// 删除记录
async function deleteRecord(id) {
    if (!confirm('确定要删除这条记录吗？')) return;
    
    try {
        const response = await fetch(`/api/records/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadRecords();
            loadStats();
        } else {
            alert('删除失败');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// 加载统计数据
async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();
        
        document.getElementById('total-income').textContent = `¥${stats.total_income.toFixed(2)}`;
        document.getElementById('total-expense').textContent = `¥${stats.total_expense.toFixed(2)}`;
        document.getElementById('balance').textContent = `¥${stats.balance.toFixed(2)}`;
    } catch (error) {
        console.error('Error:', error);
    }
}

// 清除筛选
function clearFilter() {
    document.getElementById('filter-type').value = '';
    document.getElementById('filter-start').value = '';
    document.getElementById('filter-end').value = '';
    loadRecords();
}

// 页面加载时初始化
loadRecords();
loadStats();
