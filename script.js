const modal = document.getElementById('authModal');
const form = document.getElementById('authForm');
const nameInput = document.getElementById('fullName');
const nameLabel = document.getElementById('nameLabel');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const message = document.getElementById('formMessage');
const title = document.getElementById('modalTitle');
const subtitle = document.getElementById('modalSubtitle');
const submit = document.getElementById('submitBtn');
const switchText = document.getElementById('switchText');
const switchButton = document.getElementById('switchMode');
let mode = 'register';
let currentUser = null;

function getUsers(){
  try { return JSON.parse(localStorage.getItem('brightpath_users') || '[]'); }
  catch { return []; }
}
function setMode(nextMode){
  mode = nextMode;
  const registering = mode === 'register';
  title.textContent = registering ? 'Create your account' : 'Welcome back';
  subtitle.textContent = registering ? 'Enter your details to get started.' : 'Log in with your registered email and password.';
  nameLabel.hidden = !registering;
  nameInput.required = registering;
  passwordInput.autocomplete = registering ? 'new-password' : 'current-password';
  submit.textContent = registering ? 'Create account' : 'Login';
  switchText.textContent = registering ? 'Already have an account?' : 'New here?';
  switchButton.textContent = registering ? 'Login' : 'Register';
  message.textContent = '';
  message.className = 'form-message';
  passwordInput.value = '';
}
function openModal(nextMode){setMode(nextMode);modal.hidden=false;document.body.style.overflow='hidden';setTimeout(()=>emailInput.focus(),50);}
function closeModal(){modal.hidden=true;document.body.style.overflow='';form.reset();message.textContent='';}
document.querySelectorAll('[data-open]').forEach(button=>button.addEventListener('click',()=>openModal(button.dataset.open)));
document.getElementById('closeModal').addEventListener('click',closeModal);
modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeModal();});
switchButton.addEventListener('click',()=>setMode(mode==='register'?'login':'register'));
document.getElementById('menuToggle').addEventListener('click',()=>document.getElementById('navMenu').classList.toggle('open'));
document.querySelectorAll('#navMenu a').forEach(a=>a.addEventListener('click',()=>document.getElementById('navMenu').classList.remove('open')));
document.getElementById('year').textContent=new Date().getFullYear();

// Demo-only password hashing. This is not a replacement for secure server-side authentication.
async function hashPassword(value){
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,'0')).join('');
}
form.addEventListener('submit',async e=>{
  e.preventDefault();
  message.className='form-message';
  message.textContent='';
  const email=emailInput.value.trim().toLowerCase();
  const password=passwordInput.value;
  const users=getUsers();
  submit.disabled=true;
  try{
    const passwordHash=await hashPassword(password);
    if(mode==='register'){
      const name=nameInput.value.trim();
      if(!name){message.textContent='Please enter your name.';return;}
      if(users.some(user=>user.email===email)){message.textContent='An account with this email already exists. Please log in.';return;}
      users.push({name,email,passwordHash});
      localStorage.setItem('brightpath_users',JSON.stringify(users));
      currentUser={name,email};
      message.textContent='Registration successful! Welcome, '+name+'.';
    }else{
      const user=users.find(item=>item.email===email&&item.passwordHash===passwordHash);
      if(!user){message.textContent='Incorrect email or password. Please try again.';return;}
      currentUser={name:user.name,email:user.email};
      message.textContent='Login successful! Welcome back, '+user.name+'.';
    }
    message.className='form-message success';
    submit.textContent='Success ✓';
    setTimeout(()=>{closeModal();alert('Hello, '+currentUser.name+'! You are signed in to this demo website.');setMode('login');},650);
  }catch(err){message.textContent='Something went wrong. Please try again.';}
  finally{submit.disabled=false;}
});
