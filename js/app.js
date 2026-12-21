class LuckyWheelApp {
    constructor(config) {
        this.config = config;
        this.canvas = document.getElementById('wheelCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.spinBtn = document.getElementById('spinBtn');
        this.livePrizeText = document.getElementById('livePrizeText');

        this.spinCount = 0;
        this.currentRotation = 0;
        this.isSpinning = false;
        this.isGameOver = false;
        this.timerInterval = null;
        this.autoCloseTimeout = null;
        this.trackingRaf = null;
        this.currentQuestionIndex = 0;
        this.images = new Map();

        this.init();
    }

    init() {
        this.preloadImages();
        this.drawWheel();
        this.updateLiveIndicatorByAngle(0);
        this.spinBtn.addEventListener('click', () => this.handleSpin());
    }

    preloadImages() {
        this.config.prizes.forEach((prize) => {
            if (!prize.image) return;

            const img = new Image();
            img.onload = () => {
                this.images.set(prize.image, img);
                this.drawWheel();
            };
            img.onerror = () => {
                this.images.delete(prize.image);
            };
            img.src = prize.image;
        });
    }

    drawWheel() {
        const prizes = this.config.prizes;
        const numSegments = prizes.length;
        const arcSize = (2 * Math.PI) / numSegments;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const radius = centerX;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        prizes.forEach((prize, i) => {
            const startAngle = i * arcSize - Math.PI / 2 - arcSize / 2;
            const endAngle = startAngle + arcSize;
            const midAngle = startAngle + arcSize / 2;

            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            this.ctx.closePath();
            this.ctx.fillStyle = prize.color;
            this.ctx.fill();

            this.ctx.lineWidth = 2;
            this.ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
            this.ctx.stroke();

            this.ctx.save();
            this.ctx.translate(centerX, centerY);
            this.ctx.rotate(midAngle);

            const img = prize.image ? this.images.get(prize.image) : null;
            const avatarRadius = 34;
            const avatarCenterX = radius - 66;

            if (img) {
                this.ctx.save();
                this.ctx.beginPath();
                this.ctx.arc(avatarCenterX, 0, avatarRadius, 0, Math.PI * 2);
                this.ctx.closePath();
                this.ctx.clip();

                const size = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
                const sx = ((img.naturalWidth || img.width) - size) / 2;
                const sy = ((img.naturalHeight || img.height) - size) / 2;
                this.ctx.drawImage(
                    img,
                    sx,
                    sy,
                    size,
                    size,
                    avatarCenterX - avatarRadius,
                    -avatarRadius,
                    avatarRadius * 2,
                    avatarRadius * 2
                );
                this.ctx.restore();

                this.ctx.beginPath();
                this.ctx.arc(avatarCenterX, 0, avatarRadius, 0, Math.PI * 2);
                this.ctx.lineWidth = 3;
                this.ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
                this.ctx.stroke();

                this.ctx.textAlign = "right";
                this.ctx.fillStyle = prize.textColor;
                this.ctx.font = "600 22px -apple-system, BlinkMacSystemFont, sans-serif";
                this.ctx.fillText(prize.name, avatarCenterX - avatarRadius - 14, 7);
            } else {
                this.ctx.textAlign = "right";
                this.ctx.fillStyle = prize.textColor;
                this.ctx.font = "600 25px -apple-system, BlinkMacSystemFont, sans-serif";
                this.ctx.fillText(prize.name, radius - 45, 9);
            }

            this.ctx.restore();
        });
    }

    updateLiveIndicatorByAngle(deg) {
        const prizes = this.config.prizes;
        const numSegments = prizes.length;
        const segmentAngle = 360 / numSegments;

        const normalizedDeg = ((deg % 360) + 360) % 360;
        const index = Math.floor(((360 - normalizedDeg + segmentAngle / 2) % 360) / segmentAngle);
        const currentPrize = prizes[index];

        if (currentPrize && this.livePrizeText.textContent !== currentPrize.name) {
            this.livePrizeText.textContent = currentPrize.name;
        }
    }

    startTrackingRotation() {
        const track = () => {
            const style = window.getComputedStyle(this.canvas);
            const transform = style.transform;

            if (transform && transform !== 'none') {
                const values = transform.split('(')[1].split(')')[0].split(',');
                const a = parseFloat(values[0]);
                const b = parseFloat(values[1]);
                const angle = Math.atan2(b, a) * (180 / Math.PI);
                this.updateLiveIndicatorByAngle(angle);
            }

            if (this.isSpinning) {
                this.trackingRaf = requestAnimationFrame(track);
            }
        };
        this.trackingRaf = requestAnimationFrame(track);
    }

    determineWinnerIndex() {
        const nextSpinNumber = this.spinCount + 1;
        const prizes = this.config.prizes;

        if (this.config.fixedDraws && this.config.fixedDraws[nextSpinNumber] !== undefined) {
            const targetId = this.config.fixedDraws[nextSpinNumber];
            const foundIndex = prizes.findIndex(p => p.id === targetId);
            if (foundIndex !== -1) {
                return foundIndex;
            }
        }

        const totalWeight = prizes.reduce((sum, p) => sum + p.probability, 0);
        let random = Math.random() * totalWeight;

        for (let i = 0; i < prizes.length; i++) {
            if (random < prizes[i].probability) {
                return i;
            }
            random -= prizes[i].probability;
        }
        return 0;
    }

    handleSpin() {
        if (this.isSpinning || this.isGameOver) return;

        this.isSpinning = true;
        this.spinBtn.disabled = true;

        const winnerIndex = this.determineWinnerIndex();
        this.spinCount++;

        const numSegments = this.config.prizes.length;
        const segmentAngle = 360 / numSegments;

        const targetAngle = 360 - (winnerIndex * segmentAngle);
        const currentMod = this.currentRotation % 360;
        const deltaAngle = 2160 + (targetAngle - currentMod + 360) % 360;

        this.currentRotation += deltaAngle;
        this.canvas.style.transform = `rotate(${this.currentRotation}deg)`;

        this.startTrackingRotation();

        setTimeout(() => {
            this.isSpinning = false;
            cancelAnimationFrame(this.trackingRaf);
            this.updateLiveIndicatorByAngle(this.currentRotation);
            this.spinBtn.disabled = false;
            this.onSpinEnd(this.config.prizes[winnerIndex]);
        }, 4600);
    }

    onSpinEnd(prize) {
        clearTimeout(this.autoCloseTimeout);

        if (prize.triggerGrandQuest) {
            this.showAlert({
                title: `抽中：${prize.name}`,
                message: prize.tip,
                buttons: [
                    {
                        text: "好的",
                        className: "bold",
                        onClick: () => {
                            clearTimeout(this.autoCloseTimeout);
                            this.hideAlert();
                            this.openGrandInviteModal();
                        }
                    }
                ]
            });

            this.autoCloseTimeout = setTimeout(() => {
                this.hideAlert();
                this.openGrandInviteModal();
            }, prize.autoNextDelay || 3000);
            return;
        }

        if (prize.isHiddenGift) {
            this.showAlert({
                title: "解锁隐藏奖励！",
                message: `${prize.tip}\n是否接受终极限时挑战以领取礼物？`,
                buttons: [
                    { text: "不接受", className: "", onClick: () => this.hideAlert() },
                    {
                        text: "接受",
                        className: "bold",
                        onClick: () => {
                            this.hideAlert();
                            this.startQuizChallenge(0);
                        }
                    }
                ]
            });
            return;
        }

        this.showAlert({
            title: `抽中：${prize.name}`,
            message: prize.tip,
            buttons: [
                { text: "好的", className: "bold", onClick: () => this.hideAlert() }
            ]
        });
    }

    openGrandInviteModal() {
        const quest = this.config.grandQuest;
        this.showAlert({
            title: quest.inviteTitle,
            message: quest.inviteMessage,
            buttons: [
                {
                    text: "不接受",
                    className: "",
                    onClick: () => this.hideAlert()
                },
                {
                    text: "接受",
                    className: "bold",
                    onClick: () => {
                        this.hideAlert();
                        this.openGrandRulesModal();
                    }
                }
            ]
        });
    }

    openGrandRulesModal() {
        const quest = this.config.grandQuest;
        this.showAlert({
            title: quest.rulesTitle,
            message: quest.rulesMessage,
            buttons: [
                {
                    text: "否",
                    className: "",
                    onClick: () => this.hideAlert()
                },
                {
                    text: "确认",
                    className: "bold",
                    onClick: () => {
                        this.hideAlert();
                        this.startQuizChallenge(0);
                    }
                }
            ]
        });
    }

    startQuizChallenge(questionIndex) {
        const quest = this.config.grandQuest;
        const questions = quest.questions || [];
        const currentQ = questions[questionIndex];

        if (!currentQ) {
            this.completeGrandQuest();
            return;
        }

        this.currentQuestionIndex = questionIndex;
        clearInterval(this.timerInterval);

        document.getElementById('wheelView').classList.add('hidden');
        document.getElementById('quizView').classList.remove('hidden');

        document.querySelector('.timer-label').textContent =
            `第 ${questionIndex + 1} / ${questions.length} 题 · 限时 ${quest.timeLimit} 秒`;
        document.getElementById('quizQuestion').textContent = currentQ.question;

        const optionsContainer = document.getElementById('quizOptions');
        optionsContainer.innerHTML = '';

        currentQ.options.forEach((optText, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = optText;
            btn.onclick = () => this.handleAnswer(index);
            optionsContainer.appendChild(btn);
        });

        let timeLeft = quest.timeLimit * 1000;
        const totalTime = timeLeft;
        const timerText = document.getElementById('timerText');
        const progressBar = document.getElementById('progressBar');

        timerText.textContent = `${quest.timeLimit.toFixed(1)}s`;
        progressBar.style.width = '100%';
        progressBar.style.backgroundColor = 'var(--glass-text)';

        this.timerInterval = setInterval(() => {
            timeLeft -= 50;
            if (timeLeft <= 0) {
                clearInterval(this.timerInterval);
                timerText.textContent = "0.0s";
                progressBar.style.width = "0%";
                this.failChallenge(quest.timeoutMessage);
            } else {
                timerText.textContent = `${(timeLeft / 1000).toFixed(1)}s`;
                const percent = (timeLeft / totalTime) * 100;
                progressBar.style.width = `${percent}%`;
                if (percent < 35) {
                    progressBar.style.backgroundColor = 'var(--glass-text-muted)';
                }
            }
        }, 50);
    }

    handleAnswer(selectedIndex) {
        clearInterval(this.timerInterval);
        const quest = this.config.grandQuest;
        const currentQ = quest.questions[this.currentQuestionIndex];

        if (selectedIndex === currentQ.correctIndex) {
            const nextIndex = this.currentQuestionIndex + 1;
            if (nextIndex < quest.questions.length) {
                this.startQuizChallenge(nextIndex);
            } else {
                this.completeGrandQuest();
            }
        } else {
            this.failChallenge(quest.wrongMessage);
        }
    }

    completeGrandQuest() {
        clearInterval(this.timerInterval);
        const quest = this.config.grandQuest;

        this.showAlert({
            title: quest.successTitle,
            message: quest.successMessage,
            buttons: [
                {
                    text: "退出",
                    className: "bold",
                    onClick: () => {
                        this.hideAlert();
                        this.exitQuizToWheel();
                    }
                }
            ]
        });
    }

    failChallenge(reason) {
        clearInterval(this.timerInterval);
        this.showAlert({
            title: "提示",
            message: reason,
            buttons: [
                {
                    text: "退出",
                    className: "danger bold",
                    onClick: () => {
                        this.hideAlert();
                        this.exitQuizToWheel();
                    }
                }
            ]
        });
    }

    exitQuizToWheel() {
        clearInterval(this.timerInterval);
        document.getElementById('quizView').classList.add('hidden');
        document.getElementById('wheelView').classList.remove('hidden');
    }

    showAlert({ title, message, buttons }) {
        const iconEl = document.getElementById('alertIcon');
        if (iconEl) {
            iconEl.textContent = '';
            iconEl.classList.add('hidden');
        }

        document.getElementById('alertTitle').textContent = title;
        document.getElementById('alertMessage').innerText = message;

        const actionsEl = document.getElementById('alertActions');
        actionsEl.innerHTML = '';

        buttons.forEach(btnInfo => {
            const btn = document.createElement('button');
            btn.className = `alert-btn ${btnInfo.className || ''}`;
            btn.textContent = btnInfo.text;
            btn.onclick = btnInfo.onClick;
            actionsEl.appendChild(btn);
        });

        document.getElementById('iosModal').classList.remove('hidden');
    }

    hideAlert() {
        document.getElementById('iosModal').classList.add('hidden');
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new LuckyWheelApp(GAME_CONFIG);
});