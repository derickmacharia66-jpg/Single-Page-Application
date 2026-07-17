const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const resultSection = document.getElementById('resultSection');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('errorMessage');

const wordTitle = document.getElementById('wordTitle');
const wordPhonetic = document.getElementById('wordPhonetic');
const audioBtn = document.getElementById('audioBtn');
const meaningsContainer = document.getElementById('meaningsContainer');
const synonymsWrapper = document.getElementById('synonymsWrapper');
const synonymsList = document.getElementById('synonymsList');
const sourceLink = document.getElementById('sourceLink');

let currentAudioUrl = null;

const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    if (currentTheme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
});

searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
        fetchWordData(query);
    }
});

async function fetchWordData(word) {
    loadingDiv.style.display = 'block';
    resultSection.style.display = 'none';
    errorDiv.style.display = 'none';

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        
        if (!response.ok) {
            throw new Error("We couldn't find the word you're looking for.");
        }

        const data = await response.json();
        displayWordData(data[0]);
    } catch (err) {
        showError(err.message || 'An error occurred while fetching details. Please check your connection.');
    } finally {
        loadingDiv.style.display = 'none';
    }
}

function displayWordData(wordData) {
    wordTitle.textContent = wordData.word;
    
    if (wordData.phonetic) {
        wordPhonetic.textContent = wordData.phonetic;
        wordPhonetic.style.display = 'block';
    } else if (wordData.phonetics && wordData.phonetics.length > 0) {
        const textPhonetic = wordData.phonetics.find(p => p.text);
        wordPhonetic.textContent = textPhonetic ? textPhonetic.text : '';
        wordPhonetic.style.display = textPhonetic ? 'block' : 'none';
    } else {
        wordPhonetic.style.display = 'none';
    }

    currentAudioUrl = null;
    if (wordData.phonetics && wordData.phonetics.length > 0) {
        const audioObj = wordData.phonetics.find(p => p.audio !== "");
        if (audioObj) {
            currentAudioUrl = audioObj.audio;
        }
    }
    audioBtn.style.display = currentAudioUrl ? 'flex' : 'none';

    meaningsContainer.innerHTML = '';
    let allSynonyms = [];

    wordData.meanings.forEach(meaning => {
        const meaningBlock = document.createElement('div');
        meaningBlock.className = 'meaning-block';

        const partOfSpeech = document.createElement('h3');
        partOfSpeech.className = 'part-of-speech';
        partOfSpeech.textContent = meaning.partOfSpeech;
        meaningBlock.appendChild(partOfSpeech);

        const ul = document.createElement('ul');
        ul.className = 'definition-list';

        meaning.definitions.slice(0, 2).forEach(def => {
            const li = document.createElement('li');
            li.className = 'definition-item';

            const defText = document.createElement('p');
            defText.className = 'definition-text';
            defText.textContent = def.definition;
            li.appendChild(defText);

            if (def.example) {
                const exampleText = document.createElement('p');
                exampleText.className = 'example-text';
                exampleText.textContent = `"${def.example}"`;
                li.appendChild(exampleText);
            }

            ul.appendChild(li);
        });

        meaningBlock.appendChild(ul);
        meaningsContainer.appendChild(meaningBlock);

        if (meaning.synonyms && meaning.synonyms.length > 0) {
            allSynonyms = allSynonyms.concat(meaning.synonyms);
        }
    });

    if (allSynonyms.length > 0) {
        synonymsWrapper.style.display = 'block';
        synonymsList.innerHTML = '';
    
        const uniqueSynonyms = [...new Set(allSynonyms)].slice(0, 5);
        uniqueSynonyms.forEach(syn => {
            const badge = document.createElement('span');
            badge.className = 'synonym-badge';
            badge.textContent = syn;

            badge.addEventListener('click', () => {
                searchInput.value = syn;
                fetchWordData(syn);
            });
            
            synonymsList.appendChild(badge);
        });
    } else {
        synonymsWrapper.style.display = 'none';
    }

    if (wordData.sourceUrls && wordData.sourceUrls.length > 0) {
        sourceLink.href = wordData.sourceUrls[0];
        sourceLink.textContent = wordData.sourceUrls[0];
    } else {
        sourceLink.href = "https://en.wiktionary.org";
        sourceLink.textContent = "Wiktionary";
    }

    resultSection.style.display = 'block';
}

audioBtn.addEventListener('click', () => {
    if (currentAudioUrl) {
        const audio = new Audio(currentAudioUrl);
        audio.play().catch(() => {
            alert("Could not play the pronunciation audio.");
        });
    }
});

function showError(msg) {
    errorDiv.textContent = msg;
    errorDiv.style.display = 'block';
    resultSection.style.display = 'none';
}