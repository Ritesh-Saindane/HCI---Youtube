// Data
const questionsData = [
  {
    id: 1,
    text: 'What are the key principles of Human-Computer Interaction?',
    author: 'Sarah Johnson',
    timestamp: '2d ago',
    upvotes: 245,
    answers: 12,
    topics: ['HCI', 'Design', 'Usability']
  },
  {
    id: 2,
    text: "How does Fitts' Law apply to UI design?",
    author: 'Michael Chen',
    timestamp: '3d ago',
    upvotes: 189,
    answers: 8,
    topics: ['Fitts Law', 'UI Design', 'UX']
  },
  {
    id: 3,
    text: 'What is the difference between usability and user experience?',
    author: 'Emma Wilson',
    timestamp: '5d ago',
    upvotes: 167,
    answers: 15,
    topics: ['Usability', 'UX', 'Design']
  }
];

const spacesData = [
  { name: 'HCI Design', followers: '45.2K' },
  { name: 'UX Research', followers: '38.9K' },
  { name: 'Product Design', followers: '52.1K' },
  { name: 'Interface Design', followers: '29.5K' }
];

// State management (in-memory)
const appState = {
  questions: questionsData.map(q => ({
    ...q,
    userVote: null,
    currentUpvotes: q.upvotes,
    userAnswers: []
  })),
  followedSpaces: new Set()
};

// Initialize app
function init() {
  renderQuestions();
  renderSpaces();
  setupNavigation();
  setupSearch();
}

// Render questions
function renderQuestions() {
  const mainFeed = document.getElementById('mainFeed');
  mainFeed.innerHTML = '';

  appState.questions.forEach(question => {
    const card = createQuestionCard(question);
    mainFeed.appendChild(card);
  });
}

// Create question card
function createQuestionCard(question) {
  const card = document.createElement('div');
  card.className = 'question-card';
  card.dataset.questionId = question.id;

  const initials = question.author.split(' ').map(n => n[0]).join('');

  card.innerHTML = `
    <div class="question-header">
      <div class="question-avatar">${initials}</div>
      <div class="question-meta">
        <span class="question-author">${question.author}</span>
        <span>•</span>
        <span>${question.timestamp}</span>
      </div>
    </div>
    
    <h2 class="question-text">${question.text}</h2>
    
    <div class="question-topics">
      ${question.topics.map(topic => `<span class="topic-tag">${topic}</span>`).join('')}
    </div>
    
    <div class="question-actions">
      <div class="vote-group">
        <button class="vote-btn upvote-btn ${question.userVote === 'up' ? 'active' : ''}" title="Upvote">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 4l8 8h-6v8h-4v-8H4z"/>
          </svg>
        </button>
        <span class="vote-count">${question.currentUpvotes}</span>
        <button class="vote-btn downvote-btn ${question.userVote === 'down' ? 'active' : ''}" title="Downvote">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 20l-8-8h6V4h4v8h6z"/>
          </svg>
        </button>
      </div>
      <button class="answer-btn">Answer</button>
    </div>
    
    <div class="answer-form"></div>
    <div class="user-answers"></div>
  `;

  setupQuestionListeners(card, question);

  if (question.userAnswers.length > 0) {
    renderUserAnswers(card, question);
  }

  return card;
}

// Setup question event listeners
function setupQuestionListeners(card, question) {
  const upvoteBtn = card.querySelector('.upvote-btn');
  const downvoteBtn = card.querySelector('.downvote-btn');
  const answerBtn = card.querySelector('.answer-btn');

  upvoteBtn.addEventListener('click', () => handleVote(question, 'up', card));
  downvoteBtn.addEventListener('click', () => handleVote(question, 'down', card));
  answerBtn.addEventListener('click', () => toggleAnswerForm(question, card));
}

// Handle vote
function handleVote(question, voteType, card) {
  const voteCount = card.querySelector('.vote-count');
  const upvoteBtn = card.querySelector('.upvote-btn');
  const downvoteBtn = card.querySelector('.downvote-btn');

  if (question.userVote === voteType) {
    // Remove vote
    question.userVote = null;
    question.currentUpvotes = question.upvotes;
    upvoteBtn.classList.remove('active');
    downvoteBtn.classList.remove('active');
  } else {
    const previousVote = question.userVote;
    question.userVote = voteType;
    
    if (voteType === 'up') {
      question.currentUpvotes = previousVote === 'down' ? question.upvotes + 2 : question.upvotes + 1;
      upvoteBtn.classList.add('active');
      downvoteBtn.classList.remove('active');
    } else {
      question.currentUpvotes = previousVote === 'up' ? question.upvotes - 2 : question.upvotes - 1;
      downvoteBtn.classList.add('active');
      upvoteBtn.classList.remove('active');
    }
  }

  voteCount.textContent = question.currentUpvotes;
}

// Toggle answer form
function toggleAnswerForm(question, card) {
  const answerForm = card.querySelector('.answer-form');

  if (answerForm.classList.contains('show')) {
    answerForm.classList.remove('show');
    answerForm.innerHTML = '';
  } else {
    answerForm.classList.add('show');
    answerForm.innerHTML = `
      <textarea class="answer-textarea" placeholder="Write your answer..."></textarea>
      <div class="answer-form-actions">
        <button class="submit-answer-btn">Submit Answer</button>
        <button class="cancel-btn">Cancel</button>
      </div>
    `;

    const textarea = answerForm.querySelector('.answer-textarea');
    const submitBtn = answerForm.querySelector('.submit-answer-btn');
    const cancelBtn = answerForm.querySelector('.cancel-btn');

    textarea.focus();

    submitBtn.addEventListener('click', () => {
      const answerText = textarea.value.trim();
      if (answerText) {
        addUserAnswer(question, answerText, card);
        answerForm.classList.remove('show');
        answerForm.innerHTML = '';
      }
    });

    cancelBtn.addEventListener('click', () => {
      answerForm.classList.remove('show');
      answerForm.innerHTML = '';
    });
  }
}

// Add user answer
function addUserAnswer(question, answerText, card) {
  const newAnswer = {
    author: 'You',
    time: 'Just now',
    text: answerText
  };

  question.userAnswers.push(newAnswer);
  renderUserAnswers(card, question);
}

// Render user answers
function renderUserAnswers(card, question) {
  const answersContainer = card.querySelector('.user-answers');
  answersContainer.innerHTML = '';

  question.userAnswers.forEach(answer => {
    const answerDiv = document.createElement('div');
    answerDiv.className = 'answer-item';
    answerDiv.innerHTML = `
      <div class="answer-header">
        <span class="answer-author">${answer.author}</span>
        <span>•</span>
        <span class="answer-time">${answer.time}</span>
      </div>
      <p class="answer-text">${answer.text}</p>
    `;
    answersContainer.appendChild(answerDiv);
  });
}

// Render spaces
function renderSpaces() {
  const spacesList = document.getElementById('spacesList');
  spacesList.innerHTML = '';

  spacesData.forEach((space, index) => {
    const spaceDiv = document.createElement('div');
    spaceDiv.className = 'space-item';
    const isFollowing = appState.followedSpaces.has(index);
    
    spaceDiv.innerHTML = `
      <div class="space-info">
        <div class="space-name">${space.name}</div>
        <div class="space-followers">${space.followers} followers</div>
      </div>
      <button class="follow-btn ${isFollowing ? 'following' : ''}">
        ${isFollowing ? 'Following' : 'Follow'}
      </button>
    `;

    const followBtn = spaceDiv.querySelector('.follow-btn');
    followBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFollowSpace(index, followBtn);
    });

    spacesList.appendChild(spaceDiv);
  });
}

// Toggle follow space
function toggleFollowSpace(spaceIndex, button) {
  if (appState.followedSpaces.has(spaceIndex)) {
    appState.followedSpaces.delete(spaceIndex);
    button.classList.remove('following');
    button.textContent = 'Follow';
  } else {
    appState.followedSpaces.add(spaceIndex);
    button.classList.add('following');
    button.textContent = 'Following';
  }
}

// Setup navigation
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

// Setup search
function setupSearch() {
  const searchInput = document.getElementById('searchInput');
  
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const query = searchInput.value.trim();
      if (query) {
        showNotification(`Searching for: "${query}"`);
        searchInput.value = '';
      }
    }
  });
}

// Show notification
function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}