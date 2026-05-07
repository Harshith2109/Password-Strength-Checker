const passwordInput = document.getElementById('passwordInput');
const toggleVisibility = document.getElementById('toggleVisibility');
const eyeIcon = document.getElementById('eyeIcon');
const resultContainer = document.getElementById('resultContainer');
const meterFill = document.getElementById('meterFill');
const strengthText = document.getElementById('strengthText');
const entropyValue = document.getElementById('entropyValue');
const complexityLevel = document.getElementById('complexityLevel');
const suggestionsList = document.getElementById('suggestionsList');
const suggestionCard = document.getElementById('suggestionCard');
const suggestedPassword = document.getElementById('suggestedPassword');
const copyPasswordBtn = document.getElementById('copyPassword');

// Copy password to clipboard
copyPasswordBtn.addEventListener('click', () => {
    const text = suggestedPassword.innerText;
    navigator.clipboard.writeText(text).then(() => {
        copyPasswordBtn.classList.add('copied');
        setTimeout(() => copyPasswordBtn.classList.remove('copied'), 2000);
    });
});

// Toggle password visibility
toggleVisibility.addEventListener('click', () => {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    // Update eye icon
    if (type === 'text') {
        eyeIcon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
    } else {
        eyeIcon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
    }
});

// Debounce function to limit API calls
function debounce(func, timeout = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => { func.apply(this, args); }, timeout);
    };
}

const analyzePassword = async (password) => {
    if (!password) {
        resultContainer.classList.add('hidden');
        return;
    }

    try {
        const response = await fetch('/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });

        const data = await response.json();
        updateUI(data);
    } catch (error) {
        console.error('Error analyzing password:', error);
    }
};

const updateUI = (data) => {
    resultContainer.classList.remove('hidden');
    
    // Update strength meter
    const scorePercentage = (data.score / 5) * 100;
    meterFill.style.width = `${scorePercentage}%`;
    meterFill.style.backgroundColor = data.color;
    
    // Update labels
    strengthText.innerText = data.strength;
    strengthText.style.color = data.color;
    
    entropyValue.innerText = data.entropy.toFixed(2);
    complexityLevel.innerText = data.strength;
    complexityLevel.style.color = data.color;
    
    // Handle suggested password
    if (data.suggested_password) {
        suggestionCard.classList.remove('hidden');
        suggestedPassword.innerText = data.suggested_password;
    } else {
        suggestionCard.classList.add('hidden');
    }
    
    // Update suggestions
    suggestionsList.innerHTML = '';

    if (data.suggestions.length === 0) {
        const li = document.createElement('li');
        li.innerText = 'Your password looks solid! Stronger than a fortress.';
        li.style.color = 'var(--success)';
        suggestionsList.appendChild(li);
    } else {
        data.suggestions.forEach(suggestion => {
            const li = document.createElement('li');
            li.innerText = suggestion;
            suggestionsList.appendChild(li);
        });
    }
};

// Listen for input with debounce
passwordInput.addEventListener('input', debounce((e) => {
    analyzePassword(e.target.value);
}));
