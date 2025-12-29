/**
 * Graduate Affairs System - Core Logic
 * Handles State, Storage, and UI Interactions for both Graduate and Admin portals.
 */

class GraduateSystem {
    constructor() {
        this.data = {
            graduates: [],
            requests: [],
            jobs: [],
            
            // Mock Session State
            currentUser: null // Will be set on init
        };
        
        // Data Keys for LocalStorage
        this.STORAGE_KEY = 'grad_system_db';
        
        // Load or Seed Data
        this.loadData();
    }

    // --- Data Management ---

    loadData() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            this.data = JSON.parse(stored);
        } else {
            this.seedData();
        }
    }

    saveData() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    }

    seedData() {
        // Create Initial Mock Data if nothing exists
        this.data.graduates = [
            { id: '202410293', name: 'أحمد محمد علي', major: 'علوم الحاسب', year: '2024', gpa: '3.85', phone: '0501234567', email: 'ahmed@std.edu.sa', password: '123' },
            { id: '202410294', name: 'سارة خالد العتيبي', major: 'نظم المعلومات', year: '2024', gpa: '3.95', phone: '0507654321', email: 'sara@std.edu.sa', password: '123' },
            { id: '202310101', name: 'فهد سلمان', major: 'هندسة برمجيات', year: '2023', gpa: '2.5', phone: '0555555555', email: 'fahad@std.edu.sa', password: '123' }
        ];

        this.data.requests = [
            { id: 101, gradId: '202410293', gradName: 'أحمد محمد علي', type: 'إفادة تخرج', date: '2024-12-25', status: 'مكتمل', notes: 'تم الإرسال للبريد' },
            { id: 102, gradId: '202410293', gradName: 'أحمد محمد علي', type: 'توصية أكاديمية', date: '2024-12-28', status: 'قيد المعالجة', notes: '' },
            { id: 103, gradId: '202410294', gradName: 'سارة خالد العتيبي', type: 'شهادة تخرج أصلية', date: '2024-12-29', status: 'قيد المعالجة', notes: '' }
        ];

        this.data.jobs = [
            { id: 1, title: 'مطور واجهات أمامية (Front-End)', company: 'شركة التقنية المتقدمة', desc: 'نبحث عن خريج حديث متميز في HTML, CSS, JS.', date: '2024-12-20' },
            { id: 2, title: 'محلل بيانات', company: 'بنك المستقبل', desc: 'وظيفة شاغرة لخريجي نظم المعلومات أو الحاسب.', date: '2024-12-25' }
        ];

        this.saveData();
        console.log("Database Seeded Initial Data");
    }

    // --- Navigation & UI ---

    getUser(id) {
        return this.data.graduates.find(g => g.id === id);
    }

    getRequest(id) {
        return this.data.requests.find(r => r.id == id);
    }

    getRequestsByGrad(gradId) {
        return this.data.requests.filter(r => r.gradId === gradId).reverse(); // Newest first
    }

    getAllRequests() {
        return this.data.requests.sort((a,b) => b.id - a.id);
    }

    navigate(viewName) {
        // Hide all sections
        document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
        
        // Show target section
        const target = document.getElementById(`view-${viewName}`);
        if(target) {
            target.classList.remove('hidden');
            target.classList.add('fade-in'); // Re-trigger animation
        }

        // Update Sidebar Active State
        document.querySelectorAll('.sidebar-menu button').forEach(btn => btn.classList.remove('active'));
        const navBtn = document.getElementById(`nav-${viewName}`);
        if(navBtn) navBtn.classList.add('active');
    }

    showToast(msg, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toastMsg');
        
        toast.className = `toast toast-${type} show`;
        toastMsg.innerText = msg;

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    logout() {
        if(confirm('هل أنت متأكد من تسجيل الخروج؟')) {
            window.location.href = 'index.html';
        }
    }

    // --- Graduate Portal Logic ---

    // For Demo: we force log in as the first student '202410293' (Ahmed)
    initGraduate() {
        this.data.currentUser = this.getUser('202410293'); 
        
        // Update Sidebar/Header
        document.getElementById('welcomeMsg').innerText = `مرحباً، ${this.data.currentUser.name.split(' ')[0]}`;
        document.getElementById('sidebarName').innerText = this.data.currentUser.name;
        
        // Populate Profile Form
        document.getElementById('p_name').value = this.data.currentUser.name;
        document.getElementById('p_id').value = this.data.currentUser.id;
        document.getElementById('p_major').value = this.data.currentUser.major;
        document.getElementById('p_year').value = this.data.currentUser.year;
        document.getElementById('p_phone').value = this.data.currentUser.phone;
        document.getElementById('p_email').value = this.data.currentUser.email;

        this.renderGradRequests();
        this.renderJobs();
    }

    renderGradRequests() {
        const tbody = document.getElementById('requestsTableBody');
        const myRequests = this.getRequestsByGrad(this.data.currentUser.id);
        
        tbody.innerHTML = '';
        if(myRequests.length === 0) {
            document.getElementById('noRequestsMsg').classList.remove('hidden');
            return;
        }

        myRequests.forEach(req => {
            let badgeClass = 'badge-pending';
            if(req.status === 'مكتمل') badgeClass = 'badge-success';
            if(req.status === 'مرفوض') badgeClass = 'badge-rejected';

            const row = `
                <tr>
                    <td>#${req.id}</td>
                    <td>${req.type}</td>
                    <td>${req.date}</td>
                    <td><span class="badge ${badgeClass}">${req.status}</span></td>
                    <td class="text-muted" style="font-size:0.9rem">${req.notes || '-'}</td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    renderJobs() {
        const container = document.getElementById('jobsContainer');
        const jobs = this.data.jobs;
        
        container.innerHTML = '';
        if(jobs.length === 0) {
            document.getElementById('noJobsMsg').classList.remove('hidden');
            return;
        }

        jobs.forEach(job => {
            const card = `
                <div class="card fade-in">
                    <div class="flex justify-between items-start mb-2">
                        <h3 style="color: var(--primary-color);">${job.title}</h3>
                        <span class="badge badge-warning" style="font-weight:400">${job.date}</span>
                    </div>
                    <h5 class="text-muted mb-2"><ion-icon name="business"></ion-icon> ${job.company}</h5>
                    <p class="mb-4 text-muted">${job.desc}</p>
                    <button class="btn btn-sm btn-outline btn-secondary" onclick="alert('تم التقديم مبدئياً. سيتم التواصل معك قريباً.')">قدم الآن</button>
                </div>
            `;
            container.innerHTML += card;
        });
    }

    handleProfileUpdate(e) {
        e.preventDefault();
        const newPhone = document.getElementById('p_phone').value;
        const newEmail = document.getElementById('p_email').value;

        // Update UI
        this.data.currentUser.phone = newPhone;
        this.data.currentUser.email = newEmail;

        // Update in Main Array
        const idx = this.data.graduates.findIndex(g => g.id === this.data.currentUser.id);
        if(idx !== -1) {
            this.data.graduates[idx] = this.data.currentUser;
            this.saveData();
            this.showToast('تم تحديث البيانات بنجاح');
        }
    }

    handleNewRequest(e) {
        e.preventDefault();
        const type = document.getElementById('req_type').value;
        const notes = document.getElementById('req_notes').value;
        
        if(!type) return;

        const newReq = {
            id: Math.floor(Math.random() * 10000) + 1000,
            gradId: this.data.currentUser.id,
            gradName: this.data.currentUser.name,
            type: type,
            date: new Date().toISOString().split('T')[0],
            status: 'قيد المعالجة',
            notes: notes
        };

        this.data.requests.push(newReq);
        this.saveData();
        
        e.target.reset();
        this.showToast('تم إرسال الطلب بنجاح! رقم الطلب: ' + newReq.id);
        
        this.renderGradRequests(); // Refresh table
        this.navigate('requests'); // Go to list
    }

    // --- Admin Portal Logic ---

    initAdmin() {
        this.renderDashboardStats();
        this.renderAdminRequests();
        this.renderGraduatesList();
    }

    renderDashboardStats() {
        document.getElementById('stat-grads').innerText = this.data.graduates.length;
        document.getElementById('stat-requests').innerText = this.data.requests.filter(r => r.status === 'قيد المعالجة').length;
        document.getElementById('stat-jobs').innerText = this.data.jobs.length;
        
        // Update Sidebar Badge
        const pendingCount = this.data.requests.filter(r => r.status === 'قيد المعالجة').length;
        const badge = document.getElementById('pendingCountBadge');
        if(pendingCount > 0) {
            badge.innerText = pendingCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    renderAdminRequests() {
        const tbody = document.getElementById('adminRequestsTable');
        const allRequests = this.getAllRequests();
        
        tbody.innerHTML = '';
        if(allRequests.length === 0) {
            document.getElementById('adminNoRequests').classList.remove('hidden');
            return;
        }

        allRequests.forEach(req => {
            let badgeClass = 'badge-pending';
            if(req.status === 'مكتمل') badgeClass = 'badge-success';
            if(req.status === 'مرفوض') badgeClass = 'badge-rejected';

            const row = `
                <tr>
                    <td>
                        <strong>${req.gradName}</strong><br>
                        <span class="text-muted" style="font-size:0.8rem">${req.gradId}</span>
                    </td>
                    <td>${req.type}</td>
                    <td>${req.date}</td>
                    <td><span class="badge ${badgeClass}">${req.status}</span></td>
                    <td>
                        <button onclick="app.openActionModal(${req.id})" class="btn btn-sm btn-primary">
                            معالجة
                        </button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    renderGraduatesList(filter = '') {
        const tbody = document.getElementById('graduatesTable');
        let grads = this.data.graduates;

        if(filter) {
            grads = grads.filter(g => g.name.includes(filter) || g.id.includes(filter));
        }

        tbody.innerHTML = '';
        grads.forEach(g => {
            const row = `
                <tr>
                    <td>${g.id}</td>
                    <td>${g.name}</td>
                    <td>${g.major}</td>
                    <td>${g.year}</td>
                    <td>${g.gpa}</td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    filterGraduates(val) {
        this.renderGraduatesList(val);
    }

    openActionModal(reqId) {
        const req = this.getRequest(reqId);
        if(!req) return;

        document.getElementById('actionReqId').value = req.id;
        document.getElementById('actionStatus').value = req.status;
        document.getElementById('actionNotes').value = req.notes || '';
        document.getElementById('actionReqInfo').innerText = `طلب ${req.type} من الطالب ${req.gradName} (${req.gradId})`;
        
        document.getElementById('actionModal').classList.remove('hidden');
    }

    submitRequestAction(e) {
        e.preventDefault();
        const id = document.getElementById('actionReqId').value;
        const newStatus = document.getElementById('actionStatus').value;
        const newNotes = document.getElementById('actionNotes').value;

        const idx = this.data.requests.findIndex(r => r.id == id);
        if(idx !== -1) {
            this.data.requests[idx].status = newStatus;
            this.data.requests[idx].notes = newNotes;
            this.saveData();

            this.showToast('تم تحديث حالة الطلب');
            document.getElementById('actionModal').classList.add('hidden');
            
            // Refresh
            this.renderAdminRequests();
            this.renderDashboardStats();
        }
    }

    handlePostJob(e) {
        e.preventDefault();
        const title = document.getElementById('job_title').value;
        const company = document.getElementById('job_company').value;
        const desc = document.getElementById('job_desc').value;

        const newJob = {
            id: Date.now(),
            title: title,
            company: company,
            desc: desc,
            date: new Date().toISOString().split('T')[0]
        };

        this.data.jobs.push(newJob);
        this.saveData();

        e.target.reset();
        this.showToast('تم نشر الإعلان بنجاح');
        
        // If in admin view, refresh stats
        this.renderDashboardStats();
    }
}

// Initialize Application
const app = new GraduateSystem();
