# Older Home - Senior Care & Management Web Application

<div align="center">

![Older Home](https://img.shields.io/badge/Older%20Home-MVC%20Web%20App-blue?style=for-the-badge&logo=homeassistant)
![PHP](https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![MySQL](https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

**Streamlining older home operations, accounts, and dashboard workflows with an MVC PHP architecture**

[![GitHub issues](https://img.shields.io/github/issues/your-username/older-home)](https://github.com/your-username/older-home/issues)
[![GitHub forks](https://img.shields.io/github/forks/your-username/older-home)](https://github.com/your-username/older-home/network)
[![GitHub stars](https://img.shields.io/github/stars/your-username/older-home)](https://github.com/your-username/older-home/stargazers)

</div>

## 🏡 Overview

Older Home is a PHP and JavaScript web application organized around a Model-View-Controller (MVC) layout. It separates authentication and database initialization (`Model`), session handling and client-side dashboard interactions (`Controller`), and user-facing pages and styling (`View`) for local or small-scale deployment.

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🔐 **Authentication Flow** | Dedicated registration, login, and logout modules (`register.php`, `login.php`, `logout.php`) |
| 🛡️ **Session Management** | Server-side session guarding via `Controller/session.php` |
| 📊 **Interactive Dashboard** | Feature-rich dashboard UI (`View/dashboard.php`) backed by `Controller/dashboard.js` |
| 🔌 **API Endpoint Layer** | Asynchronous data handling through `Model/api.php` |
| 🗄️ **Database Bootstrap** | Initial schema/setup script in `Model/setup.php` with connection helper `Model/db.php` |
| 🎨 **Custom Styling** | Dedicated stylesheet (`View/style.css`) paired with landing page `View/index.html` |

## 🛠️ Technology Stack

### Frontend
- **HTML5** - Landing and view templates (`index.html`, PHP views)
- **CSS3** - Custom layout and visual styling (`View/style.css`)
- **JavaScript** - Client-side dashboard state and DOM workflows (`Controller/dashboard.js`)

### Backend
- **PHP** - Server-side controllers, auth handlers, session checks, and API endpoints
- **MySQL** - Relational database backend configured via `Model/db.php` and `Model/setup.php`

### Development Tools
- **Git** - Version control
- **VS Code** - Code editor
- **XAMPP / Apache** - Local PHP & MySQL runtime

## 🚀 Quick Start

### Prerequisites
- Web server (Apache via XAMPP/WAMP/Laragon)
- PHP 7.4 or higher (with PDO/MySQLi and session support)
- MySQL 5.7 or higher / MariaDB
- Modern web browser

### Installation

1. **Extract / Clone the Repository**
   ```bash
   git clone https://github.com/your-username/older-home.git
   cd "older home/older home"
   ```

2. **Database Setup**
   ```sql
   -- Create database (confirm exact DB name in Model/db.php)
   CREATE DATABASE older_home_db;
   ```
   - Review and run `Model/setup.php` (via browser or CLI after verifying credentials) to initialize tables.

3. **Configuration**
   - Update host, database name, username, and password in `Model/db.php`.
   - Verify session settings in `Controller/session.php`.

4. **Server Setup**
   - Place the `older home` directory inside your web root (e.g., `htdocs/` for XAMPP).
   - Start **Apache** and **MySQL** services.
   - Open `http://localhost/older%20home/older%20home/View/index.html` (or adjust based on your virtual host / document root).

## 👥 Development Team

<div align="center">

| Role | Member | Responsibilities |
|------|--------|------------------|
| **Project Lead & Backend Developer** | **[Member Name]** | • MVC structure and routing<br>• Auth, session, and API endpoints (`Model/`, `Controller/session.php`)<br>• Database setup and deployment |
| **Frontend Developer & UI Designer** | **[Member Name]** | • Views (`index.html`, `login.php`, `register.php`, `dashboard.php`)<br>• Styling (`View/style.css`)<br>• Client-side dashboard logic (`Controller/dashboard.js`) |
| **Database & QA Engineer** | **[Member Name]** | • Schema design in `Model/setup.php`<br>• Query verification and edge-case testing<br>• Bug tracking |

</div>

## 📁 Project Structure

```text
older home/
└── older home/
    ├── Controller/
    │   ├── dashboard.js     # Client-side dashboard logic (~28.5 KB)
    │   └── session.php      # Session validation & lifecycle
    ├── Model/
    │   ├── api.php          # Backend API / AJAX handler
    │   ├── db.php           # Database connection setup
    │   ├── login.php        # Login processing
    │   ├── logout.php       # Session destruction / logout
    │   ├── register.php     # User registration handler
    │   └── setup.php        # Database/table initialization script
    └── View/
        ├── dashboard.php    # Main authenticated dashboard view
        ├── index.html       # Entry / landing page
        ├── login.php        # Login interface
        ├── register.php     # Registration interface
        └── style.css        # Application stylesheet (~14.9 KB)
```

## 🔧 System Architecture

```text
Browser (HTML / CSS / dashboard.js)
        ↓
View Layer (index.html, login.php, register.php, dashboard.php)
        ↓
Controller Layer (session.php, dashboard.js interactions)
        ↓
Model Layer (api.php, login.php, register.php, logout.php, db.php)
        ↓
MySQL Database (initialized via setup.php)
```

## 💡 Core Functionalities

### For Residents / General Users
- Browse the landing page (`View/index.html`)
- Register a new account (`View/register.php` → `Model/register.php`)
- Sign in and sign out securely (`View/login.php` → `Model/login.php` / `Model/logout.php`)

### For Staff / Authenticated Operators
- Maintain active sessions (`Controller/session.php`)
- Interact with records and widgets on `View/dashboard.php`
- Exchange JSON/request payloads with `Model/api.php`

### For Administrators
- Bootstrap database tables via `Model/setup.php`
- Manage environment credentials in `Model/db.php`

## 🎯 Unique Selling Points

1. **Clear MVC Separation** - Keeps views, controllers, and data/auth models in separate folders
2. **Self-Contained Setup** - Includes an application-level `setup.php` bootstrap script
3. **Rich Client Dashboard** - Heavy client-side logic in `dashboard.js` reduces full-page reloads
4. **Lightweight Stack** - Runs on standard LAMP/XAMPP setups without external build pipelines

## 🐛 Bug Reporting

Found a bug? Please open an issue with:
- Detailed description and affected file (`Model/`, `Controller/`, or `View/`)
- Steps to reproduce
- Expected vs. actual behavior
- Browser console / PHP error logs and screenshots (if applicable)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support & Contact

- **Project Lead**: [Member Name]
- **GitHub**: [your-username](https://github.com/your-username)
- **Project Repository**: [Older Home PHP Project](https://github.com/your-username/older-home)

## 🙏 Acknowledgments

- PHP and MySQL communities for core backend tooling
- Contributors and testers who helped refine the Older Home codebase

---

<div align="center">

### 🌟 Star this repository if you find this project useful!

**Organizing care and workflows, one module at a time.** 🏡📋

</div>