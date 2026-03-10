# 简易记账本

一个基于 Flask + SQLite 的 Web 记账应用，界面简洁美观，支持公网访问。

## 功能特点

- ✅ 添加收支记录
- ✅ 按类型、日期筛选记录
- ✅ 实时统计总收入、总支出、结余
- ✅ 响应式设计，支持手机访问
- ✅ 数据持久化存储（SQLite）

## 项目结构

```
accounting-app/
├── app.py              # Flask 后端
├── requirements.txt    # Python 依赖
├── README.md          # 说明文档
├── accounting.db      # SQLite 数据库（自动创建）
├── templates/
│   └── index.html     # 前端页面
└── static/
    ├── style.css      # 样式文件
    └── app.js         # 前端逻辑
```

## 安装和运行

### 1. 安装依赖

```bash
cd accounting-app
pip install -r requirements.txt
```

### 2. 运行应用

```bash
python app.py
```

应用将运行在 `http://0.0.0.0:5000`，局域网内其他设备可以访问。

### 3. 公网访问（可选）

要让公网访问，可以使用以下方法之一：

#### 方法一：使用 ngrok（最简单）

```bash
# 安装 ngrok
brew install ngrok

# 运行
ngrok http 5000
```

ngrok 会给你一个公网 URL，任何人都可以访问。

#### 方法二：部署到云服务器

将代码上传到云服务器（如阿里云、腾讯云），然后运行：

```bash
python app.py
```

注意：生产环境建议使用 Gunicorn：

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## 使用说明

1. 打开浏览器访问应用地址
2. 在表单中填写日期、类型、分类、金额和备注
3. 点击"添加记录"保存
4. 使用筛选功能查看特定记录
5. 统计卡片实时显示财务概况

## 技术栈

- **后端**: Python Flask
- **数据库**: SQLite
- **前端**: HTML5 + CSS3 + Vanilla JavaScript
- **UI设计**: 渐变色彩 + 卡片式布局

## 注意事项

- 数据库文件 `accounting.db` 会自动创建在程序目录
- 默认端口 5000，可在 `app.py` 中修改
- 生产环境请关闭 debug 模式
