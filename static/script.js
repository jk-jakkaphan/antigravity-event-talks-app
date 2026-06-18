document.addEventListener('DOMContentLoaded', () => {
    const refreshBtn = document.getElementById('refresh-btn');
    const notesContainer = document.getElementById('notes-container');
    const spinner = document.querySelector('.spinner');
    const btnText = document.querySelector('.btn-text');

    const fetchNotes = async () => {
        // UI Loading state
        spinner.classList.remove('hidden');
        btnText.textContent = 'Refreshing...';
        refreshBtn.disabled = true;

        try {
            const response = await fetch('/api/notes');
            const data = await response.json();
            renderNotes(data);
        } catch (error) {
            console.error('Error fetching notes:', error);
            notesContainer.innerHTML = '<p>Error loading release notes. Please try again.</p>';
        } finally {
            spinner.classList.add('hidden');
            btnText.textContent = 'Refresh';
            refreshBtn.disabled = false;
        }
    };

    const renderNotes = (notes) => {
        notesContainer.innerHTML = '';
        
        if (notes.length === 0) {
            notesContainer.innerHTML = '<p>No release notes found.</p>';
            return;
        }

        notes.forEach((note, index) => {
            let dateStr = note.published;
            if (dateStr) {
                const d = new Date(dateStr);
                if (!isNaN(d.getTime())) {
                    dateStr = d.toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    });
                }
            } else {
                dateStr = note.title; // sometimes title is the date
            }

            // Parse title for tweet content. Strip HTML.
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = note.content;
            let snippet = tempDiv.textContent || tempDiv.innerText || "";
            snippet = snippet.substring(0, 100) + '...';
            
            const tweetText = encodeURIComponent(`BigQuery Update (${dateStr}): ${snippet} #BigQuery #GoogleCloud`);
            const tweetUrl = encodeURIComponent(note.link || "https://cloud.google.com/bigquery/docs/release-notes");
            
            const card = document.createElement('div');
            card.className = 'note-card';
            card.style.animationDelay = `${index * 0.05}s`;
            
            card.innerHTML = `
                <div class="note-header">
                    <h2 class="note-title">${note.title}</h2>
                    <span class="note-date">${dateStr}</span>
                </div>
                <div class="note-content">
                    ${note.content}
                </div>
                <a href="https://twitter.com/intent/tweet?text=${tweetText}&url=${tweetUrl}" target="_blank" class="btn tweet-btn">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="margin-right: 4px; display: inline-block; vertical-align: middle;">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                    </svg>
                    Tweet this
                </a>
            `;
            
            notesContainer.appendChild(card);
        });
    };

    refreshBtn.addEventListener('click', fetchNotes);
    
    // Initial fetch
    fetchNotes();
});
