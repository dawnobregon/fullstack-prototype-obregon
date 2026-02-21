let currentUser = null;
let db = {};
const STORAGE_KEY = "ipt_demo_v1";

function loadFromStorage(){
  let raw = localStorage.getItem(STORAGE_KEY);
  db = raw ? JSON.parse(raw) : null;

  if(!db){
    db = {
      accounts:[
        {
          firstName:"Admin",
          lastName:"User",
          email:"admin@example.com",
          password:"Password123!",
          role:"admin",
          verified:true
        },
        {
          firstName:"Dawn",
          lastName:"Obregons",
          email:"dawnobregons@gmail.com",
          password:"Dawn123",
          role:"user",
          verified:true
        }
      ],
      departments:[
        {id:1,name:"Engineering",description:""},
        {id:2,name:"HR",description:""}
      ],
      employees:[],
      requests:[]
    };
    saveToStorage();
  }
}


function saveToStorage(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function navigateTo(hash){
  window.location.hash = hash;
}

function handleRouting(){
  let hash = window.location.hash || "#/";
  let route = hash.replace("#/","");
  if(route==="") route="home";

  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));

  const protectedRoutes=["profile","requests"];
  const adminRoutes=["accounts","employees","departments"];

  if(protectedRoutes.includes(route) && !currentUser){
    return navigateTo("#/login");
  }

  if(adminRoutes.includes(route) && currentUser?.role!=="admin"){
    return navigateTo("#/");
  }

  let page=document.getElementById(route+"-page");
  if(page) page.classList.add("active");

  if(route==="profile") renderProfile();
  if(route==="accounts") renderAccounts();
  if(route==="departments") renderDepartments();
  if(route==="employees") renderEmployees();
  if(route==="requests") renderRequests();
}

window.addEventListener("hashchange", handleRouting);

function setAuthState(isAuth,user=null){
  currentUser=user;
  document.body.classList.toggle("authenticated",isAuth);
  document.body.classList.toggle("not-authenticated",!isAuth);
  document.body.classList.remove("is-admin");

  if(isAuth && user.role==="admin"){
    document.body.classList.add("is-admin");
  }

  if(isAuth){
    document.getElementById("nav-username").textContent=user.firstName;
  }
}

document.getElementById("logoutBtn").addEventListener("click",()=>{
  localStorage.removeItem("auth_token");
  setAuthState(false);
  navigateTo("#/");
});

document.getElementById("registerForm").addEventListener("submit",e=>{
  e.preventDefault();
  let email=regEmail.value;

  if(db.accounts.find(a=>a.email===email)){
    alert("Email exists");
    return;
  }

  db.accounts.push({
    firstName:regFirst.value,
    lastName:regLast.value,
    email,
    password:regPass.value,
    role:"user",
    verified:false
  });

  saveToStorage();
  localStorage.setItem("unverified_email",email);
  navigateTo("#/verify-email");
});

verifyBtn.onclick=()=>{
  let email=localStorage.getItem("unverified_email");
  let acc=db.accounts.find(a=>a.email===email);
  if(acc){
    acc.verified=true;
    saveToStorage();
    navigateTo("#/login");
  }
};

document.getElementById("loginForm").addEventListener("submit",e=>{
  e.preventDefault();
  let email=loginEmail.value;
  let pass=loginPass.value;

  let user=db.accounts.find(a=>a.email===email && a.password===pass && a.verified);
  if(!user){
    alert("Invalid credentials");
    return;
  }

  localStorage.setItem("auth_token",email);
  setAuthState(true,user);
  navigateTo("#/profile");
});

function renderProfile(){
  profileContent.innerHTML=`
  <p><strong>Name:</strong> ${currentUser.firstName} ${currentUser.lastName}</p>
  <p><strong>Email:</strong> ${currentUser.email}</p>
  <p><strong>Role:</strong> ${currentUser.role}</p>`;
}

function renderAccounts(){
  accountsTable.innerHTML="";
  db.accounts.forEach(a=>{
    accountsTable.innerHTML+=`
    <tr>
      <td>${a.firstName} ${a.lastName}</td>
      <td>${a.email}</td>
      <td>${a.role}</td>
      <td>${a.verified?"✔":"—"}</td>
    </tr>`;
  });
}

function renderDepartments(){
  departmentsTable.innerHTML="";
  db.departments.forEach(d=>{
    departmentsTable.innerHTML+=`
    <tr><td>${d.name}</td><td>${d.description}</td></tr>`;
  });
}

function renderEmployees(){
  employeesTable.innerHTML="";
  db.employees.forEach(e=>{
    employeesTable.innerHTML+=`
    <tr><td>${e.id}</td><td>${e.userEmail}</td><td>${e.position}</td><td>${e.department}</td></tr>`;
  });
}

function renderRequests(){
  requestsTable.innerHTML="";
  let my=db.requests.filter(r=>r.employeeEmail===currentUser.email);
  my.forEach(r=>{
    requestsTable.innerHTML+=`
    <tr>
      <td>${r.type}</td>
      <td><span class="badge bg-warning">${r.status}</span></td>
      <td>${r.date}</td>
    </tr>`;
  });
}

loadFromStorage();

let token=localStorage.getItem("auth_token");
if(token){
  let user=db.accounts.find(a=>a.email===token);
  if(user) setAuthState(true,user);
}

if(!location.hash) navigateTo("#/");
handleRouting();

const addDeptBtn = document.getElementById("addDeptBtn");
const deptFormCard = document.getElementById("deptFormCard");
const saveDeptBtn = document.getElementById("saveDeptBtn");
const cancelDeptBtn = document.getElementById("cancelDeptBtn");

const deptName = document.getElementById("deptName");
const deptDesc = document.getElementById("deptDesc");
const departmentsTable = document.getElementById("departmentsTable");

let editingDeptIndex = null;

addDeptBtn.onclick = () => {
  deptFormCard.style.display = "block";
  deptName.value = "";
  deptDesc.value = "";
  editingDeptIndex = null;
};

cancelDeptBtn.onclick = () => {
  deptFormCard.style.display = "none";
};

saveDeptBtn.onclick = () => {

  if(!deptName.value){
    alert("Enter department name");
    return;
  }

  if(editingDeptIndex !== null){
    db.departments[editingDeptIndex].name = deptName.value;
    db.departments[editingDeptIndex].description = deptDesc.value;
  }else{
    db.departments.push({
      id: Date.now(),
      name: deptName.value,
      description: deptDesc.value
    });
  }

  saveToStorage();
  renderDepartments();
  deptFormCard.style.display = "none";
};

function renderDepartments(){
  departmentsTable.innerHTML="";

  if(db.departments.length===0){
    departmentsTable.innerHTML =
      `<tr><td colspan="3" class="text-center text-muted">No departments.</td></tr>`;
    return;
  }

  db.departments.forEach((d,i)=>{
    departmentsTable.innerHTML+=`
      <tr>
        <td>${d.name}</td>
        <td>${d.description}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary" onclick="editDept(${i})">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteDept(${i})">Delete</button>
        </td>
      </tr>`;
  });
}

function editDept(index){
  const d = db.departments[index];
  deptName.value = d.name;
  deptDesc.value = d.description;
  editingDeptIndex = index;
  deptFormCard.style.display = "block";
}

function deleteDept(index){
  if(confirm("Delete this department?")){
    db.departments.splice(index,1);
    saveToStorage();
    renderDepartments();
  }
}

const requestModal = new bootstrap.Modal(
  document.getElementById("requestModal")
);

const itemsContainer = document.getElementById("itemsContainer");
const addItemBtn = document.getElementById("addItemBtn");
const newRequestBtn = document.getElementById("newRequestBtn");
const submitRequestBtn = document.getElementById("submitRequestBtn");

function createItemRow(name = "", qty = 1) {

  const row = document.createElement("div");
  row.className = "d-flex gap-2 mb-2";

  row.innerHTML = `
    <input class="form-control item-name" placeholder="Item name" value="${name}">
    <input type="number" class="form-control item-qty" value="${qty}" style="width:80px">
    <button class="btn btn-danger remove-item">x</button>
  `;

  row.querySelector(".remove-item").onclick = () => row.remove();

  itemsContainer.appendChild(row);
}

newRequestBtn.onclick = () => {
  itemsContainer.innerHTML = "";
  createItemRow();
  requestModal.show();
};

addItemBtn.onclick = () => createItemRow();

submitRequestBtn.onclick = () => {

  const type = document.getElementById("requestType").value;

  const items = [];
  document.querySelectorAll("#itemsContainer > div").forEach(row => {
    items.push({
      name: row.querySelector(".item-name").value,
      qty: row.querySelector(".item-qty").value
    });
  });

  db.requests.push({
    type,
    items,
    status: "Pending",
    date: new Date().toLocaleDateString(),
    employeeEmail: currentUser.email
  });

  saveToStorage();
  renderRequests();
  requestModal.hide();
};