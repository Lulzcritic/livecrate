document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Simple OS detection for the main download button
    const mainDownloadBtn = document.querySelector('.btn-primary');
    
    if (mainDownloadBtn) {
        let os = "Windows";
        const userAgent = window.navigator.userAgent;
        
        if (userAgent.indexOf("Mac") !== -1) os = "macOS";
        if (userAgent.indexOf("Linux") !== -1) os = "Linux";
        
        mainDownloadBtn.addEventListener('click', (e) => {
            // Optional: Add some mechanical click effect
            const originalText = mainDownloadBtn.querySelector('.btn-text').innerText;
            mainDownloadBtn.querySelector('.btn-text').innerText = 'INITIALISATION...';
            
            setTimeout(() => {
                mainDownloadBtn.querySelector('.btn-text').innerText = originalText;
            }, 1000);
        });
    }
    
    // YouTube IFrame API integration for Audio Demo
    const startDemoBtn = document.getElementById('start-demo-btn');
    const fakeSearchInput = document.getElementById('fake-search-input');
    const crossfader = document.getElementById('demo-crossfader');
    
    let playerA = null;
    let playerB = null;
    let isPlaying = false;
    let apiReady = false;

    if (startDemoBtn && fakeSearchInput && crossfader) {
        // Load YouTube API
        const tag = document.createElement('script');
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        
        window.onYouTubeIframeAPIReady = function() {
            apiReady = true;
        };

        // Fake search interaction
        fakeSearchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const originalPlaceholder = fakeSearchInput.placeholder;
                fakeSearchInput.value = "Searching YouTube...";
                fakeSearchInput.disabled = true;
                
                setTimeout(() => {
                    fakeSearchInput.value = "Found: Ship Wrek - Over & Over";
                    setTimeout(() => {
                        fakeSearchInput.value = "";
                        fakeSearchInput.disabled = false;
                        fakeSearchInput.placeholder = "Track loaded. Press START AUDIO DEMO.";
                    }, 2000);
                }, 1000);
            }
        });

        const initPlayers = () => {
            if (!apiReady) return;
            
            // Video IDs for Demo
            const videoA = 'p_rw_W0XadA'; // Lofi hip hop radio
            const videoB = 'X8IZHHIH8U0'; // Synthwave radio
            
            // Fix for file:// protocol
            const playerOrigin = window.location.protocol === 'file:' ? 'http://localhost' : window.location.origin;

            playerA = new YT.Player('player-a', {
                height: '0',
                width: '0',
                videoId: videoA,
                host: 'https://www.youtube-nocookie.com',
                playerVars: { 
                    'autoplay': 1, 
                    'controls': 0,
                    'origin': playerOrigin,
                    'enablejsapi': 1
                },
                events: { 'onReady': onPlayerReady }
            });

            playerB = new YT.Player('player-b', {
                height: '0',
                width: '0',
                videoId: videoB,
                host: 'https://www.youtube-nocookie.com',
                playerVars: { 
                    'autoplay': 1, 
                    'controls': 0,
                    'origin': playerOrigin,
                    'enablejsapi': 1
                },
                events: { 'onReady': onPlayerReady }
            });
        };

        let playersReady = 0;
        const onPlayerReady = (event) => {
            playersReady++;
            if (playersReady === 2) {
                updateVolumes();
                document.getElementById('status-a').innerText = "PLAYING";
                document.getElementById('status-b').innerText = "PLAYING";
                document.getElementById('status-a').style.color = "var(--accent-green)";
                document.getElementById('status-b').style.color = "var(--accent-green)";
                startDemoBtn.querySelector('.btn-text').innerText = "PAUSE";
                isPlaying = true;
            }
        };

        const updateVolumes = () => {
            if (!playerA || !playerB || typeof playerA.setVolume !== 'function') return;
            
            const val = parseInt(crossfader.value);
            // 0 = A max, B 0. 50 = A max, B max. 100 = A 0, B max.
            let volA = 100;
            let volB = 100;
            
            if (val > 50) {
                volA = 100 - ((val - 50) * 2);
            } else if (val < 50) {
                volB = (val * 2);
            }

            playerA.setVolume(volA);
            playerB.setVolume(volB);
        };

        crossfader.addEventListener('input', updateVolumes);

        startDemoBtn.addEventListener('click', () => {
            if (!isPlaying) {
                if (!playerA) {
                    startDemoBtn.querySelector('.btn-text').innerText = "INITIALIZING...";
                    if (apiReady) {
                        initPlayers();
                    } else {
                        // Wait briefly if API not loaded yet
                        const checkApi = setInterval(() => {
                            if (apiReady) {
                                clearInterval(checkApi);
                                initPlayers();
                            }
                        }, 500);
                    }
                } else {
                    playerA.playVideo();
                    playerB.playVideo();
                    startDemoBtn.querySelector('.btn-text').innerText = "PAUSE";
                    document.getElementById('status-a').innerText = "PLAYING";
                    document.getElementById('status-b').innerText = "PLAYING";
                    document.getElementById('status-a').style.color = "var(--accent-green)";
                    document.getElementById('status-b').style.color = "var(--accent-green)";
                    isPlaying = true;
                }
            } else {
                if (playerA && playerB) {
                    playerA.pauseVideo();
                    playerB.pauseVideo();
                }
                startDemoBtn.querySelector('.btn-text').innerText = "START";
                document.getElementById('status-a').innerText = "PAUSED";
                document.getElementById('status-b').innerText = "PAUSED";
                document.getElementById('status-a').style.color = "var(--accent-red)";
                document.getElementById('status-b').style.color = "var(--accent-red)";
                isPlaying = false;
            }
        });
    }
    // Download Buttons GitHub API Integration
    const downloadConfig = [
        { id: 'win-download-btn', ext: '.msi' },
        { id: 'mac-download-btn', ext: '.dmg' },
        { id: 'lin-download-btn', ext: '.AppImage' }
    ];

    downloadConfig.forEach(config => {
        const btn = document.getElementById(config.id);
        if (btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                
                const originalText = btn.querySelector('.download-action').innerText;
                btn.querySelector('.download-action').innerText = '...';
                
                fetch('https://api.github.com/repos/lulzcritic/livecrate-app/releases/latest')
                    .then(response => response.json())
                    .then(data => {
                        const asset = data.assets && data.assets.find(a => a.name.endsWith(config.ext));
                        if (asset) {
                            window.location.href = asset.browser_download_url;
                        } else {
                            alert("The latest version for this platform is not available yet.");
                            btn.querySelector('.download-action').innerText = originalText;
                        }
                    })
                    .catch(error => {
                        console.error("GitHub API Error:", error);
                        alert("Unable to fetch the latest version. Please try again later.");
                        btn.querySelector('.download-action').innerText = originalText;
                    });
            });
        }
    });
});
