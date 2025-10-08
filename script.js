// Получаем элемент канваса и контекст для рисования
const cvs = document.getElementById("bird");
const ctx = cvs.getContext("2d");

// Переменные и константы игры
let frames = 0;
const DEGREE = Math.PI / 180; // Константа для углов в радианах

// Загружаем изображение спрайтов
const sprite = new Image();
sprite.src = "img/sprite.png";

// Состояния игры
const state = {
    current: 0,
    getReady: 0, // Экран подготовки
    game: 1, // Игровой процесс
    over: 2 // Экран окончания игры
}

// Координаты кнопки "Start"
const startBtn = {
    x: 120,
    y: 263,
    w: 83,
    h: 29
}

// Управление игрой через клик
cvs.addEventListener("click", function (evt) {
    switch (state.current) {
        case state.getReady:
            state.current = state.game; // Начинаем игру
            break;
        case state.game:
            if (bird.y - bird.radius <= 0) return; // Птица не может лететь выше экрана
            bird.flap(); // Птица "флапает"
            break;
        case state.over:
            let rect = cvs.getBoundingClientRect();
            let clickX = evt.clientX - rect.left;
            let clickY = evt.clientY - rect.top;

            // Проверяем, был ли клик по кнопке "Start"
            if (clickX >= startBtn.x && clickX <= startBtn.x + startBtn.w && clickY >= startBtn.y && clickY <= startBtn.y + startBtn.h) {
                pipes.reset(); // Сбрасываем трубы
                bird.speedReset(); // Сбрасываем скорость птицы
                score.reset(); // Сбрасываем счёт
                state.current = state.getReady; // Переходим в состояние подготовки
            }
            break;
    }
});

// Управление игрой через клавишу пробел
window.addEventListener("keydown", function (evt) {
    if (evt.code === "Space") {  // Если нажата клавиша пробел
        switch (state.current) {
            case state.getReady:
                state.current = state.game; // Начинаем игру
                break;
            case state.game:
                if (bird.y - bird.radius <= 0) return; // Птица не может лететь выше экрана
                bird.flap(); // Птица "флапает"  
                break;
            case state.over:
                pipes.reset(); // Сбрасываем трубы
                bird.speedReset(); // Сбрасываем скорость птицы
                score.reset(); // Сбрасываем счёт
                state.current = state.getReady; // Переходим в состояние подготовки
                break;
        }
    }
});

// Задний фон
const bg = {
    sX: 0,
    sY: 0,
    w: 275,
    h: 226,
    x: 0,
    y: cvs.height - 226,

    draw: function () {
        ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x, this.y, this.w, this.h);
        ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x + this.w, this.y, this.w, this.h); // Дублируем фон для прокрутки
    }
}

// Передний фон
const fg = {
    sX: 276,
    sY: 0,
    w: 224,
    h: 112,
    x: 0,
    y: cvs.height - 112,

    dx: 2, // Скорость прокрутки

    draw: function () {
        ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x, this.y, this.w, this.h);
        ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x + this.w, this.y, this.w, this.h); // Дублируем передний фон
    },

    update: function () {
        if (state.current == state.game) {
            this.x = (this.x - this.dx) % (this.w / 2); // Двигаем передний фон
        }
    }
}

// Птица
const bird = {
    animation: [
        { sX: 276, sY: 112 },
        { sX: 276, sY: 139 },
        { sX: 276, sY: 164 },
        { sX: 276, sY: 139 }
    ],
    x: 50,
    y: 150,
    w: 34,
    h: 26,

    radius: 12, // Радиус столкновения с трубами

    frame: 0,

    gravity: 0.25, // Гравитация
    jump: 4.6, // Сила прыжка
    speed: 0, // Скорость падения
    rotation: 0, // Угол наклона

    draw: function () {
        let bird = this.animation[this.frame];

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.drawImage(sprite, bird.sX, bird.sY, this.w, this.h, -this.w / 2, -this.h / 2, this.w, this.h);

        ctx.restore();
    },

    flap: function () {
        this.speed = -this.jump; // Поднимание птицы
    },

    update: function () {
        this.period = state.current == state.getReady ? 10 : 5; // Период анимации
        this.frame += frames % this.period == 0 ? 1 : 0; // Переход к следующему кадру
        this.frame = this.frame % this.animation.length;

        if (state.current == state.getReady) {
            this.y = 150; // Сброс позиции после окончания игры
            this.rotation = 0 * DEGREE;
        } else {
            this.speed += this.gravity; // Применяем гравитацию
            this.y += this.speed;

            if (this.y + this.h / 2 >= cvs.height - fg.h) {
                this.y = cvs.height - fg.h - this.h / 2; // Останавливаем птицу, когда она касается земли
                if (state.current == state.game) {
                    state.current = state.over; // Переходим в состояние "конец игры"
                }
            }

            if (this.speed >= this.jump) {
                this.rotation = 90 * DEGREE; // Птица падает
                this.frame = 1;
            } else {
                this.rotation = -25 * DEGREE; // Птица взлетает
            }
        }
    },

    speedReset: function () {
        this.speed = 0; // Сброс скорости
    }
}

// Экран "Get Ready"
const getReady = {
    sX: 0,
    sY: 228,
    w: 173,
    h: 152,
    x: cvs.width / 2 - 173 / 2,
    y: 80,

    draw: function () {
        if (state.current == state.getReady) {
            ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x, this.y, this.w, this.h); // Отображаем сообщение "Get Ready"
        }
    }
}

// Экран "Game Over"
const gameOver = {
    sX: 175,
    sY: 228,
    w: 225,
    h: 202,
    x: cvs.width / 2 - 225 / 2,
    y: 90,

    draw: function () {
        if (state.current == state.over) {
            ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x, this.y, this.w, this.h); // Отображаем сообщение "Game Over"
            drawStartButton();  // Рисуем кнопку "Start"
        }
    }
}

// Функция рисования кнопки "Start"
function drawStartButton() {
    ctx.fillStyle = "#FFF";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);  // Рисуем прямоугольник кнопки
    ctx.strokeRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);  // Рисуем контур кнопки

    ctx.fillStyle = "#000";
    ctx.font = "20px Arial";
    ctx.fillText("Start", startBtn.x + 20, startBtn.y + 20);  // Текст кнопки
}

// Трубы
const pipes = {
    position: [],
    passed: 0, // Количество пройденных труб

    top: {
        sX: 553,
        sY: 0
    },
    bottom: {
        sX: 502,
        sY: 0
    },

    w: 53, // Ширина трубы
    h: 400, // Высота трубы
    gap: 85, // Промежуток между трубами
    maxYPos: -150, // Максимальная высота верхней трубы
    dx: 2, // Скорость движения труб

    draw: function () {
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];

            let topYPos = p.y;
            let bottomYPos = p.y + this.h + this.gap;

            // Рисуем верхнюю трубу
            ctx.drawImage(sprite, this.top.sX, this.top.sY, this.w, this.h, p.x, topYPos, this.w, this.h);

            // Рисуем нижнюю трубу
            ctx.drawImage(sprite, this.bottom.sX, this.bottom.sY, this.w, this.h, p.x, bottomYPos, this.w, this.h);
        }
    },

    update: function () {
        if (state.current !== state.game) return;

        if (frames % 100 == 0) {
            this.position.push({
                x: cvs.width,
                y: this.maxYPos * (Math.random() + 1) // Генерируем случайную высоту для труб
            });
        }

        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];

            let bottomPipeYPos = p.y + this.h + this.gap;

            // Обнаружение столкновений с верхней трубой
            if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w && bird.y + bird.radius > p.y && bird.y - bird.radius < p.y + this.h) {
                state.current = state.over;
            }

            // Обнаружение столкновений с нижней трубой
            if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w && bird.y + bird.radius > bottomPipeYPos && bird.y - bird.radius < bottomPipeYPos + this.h) {
                state.current = state.over;
            }

            // Двигаем трубы
            p.x -= this.dx;

            // Если трубы выходят за пределы экрана, удаляем их
            if (p.x + this.w <= 0) {
                this.position.shift();
                score.value += 1; // Увеличиваем счёт
                this.passed++; // Увеличиваем количество пройденных труб

                // Ускоряем движение труб, если пройдено 10, 20, 30 труб и так далее
                if (this.passed % 10 === 0) {
                    this.dx += 0.5; // Увеличиваем скорость труб
                }

                score.best = Math.max(score.value, score.best); // Сохраняем лучший результат
                localStorage.setItem("best", score.best); // Сохраняем лучший результат в localStorage
            }
        }
    },

    reset: function () {
        this.position = []; // Сброс позиций труб
        this.passed = 0; // Сброс количества пройденных труб
    }
}

// Счёт
const score = {
    best: parseInt(localStorage.getItem("best")) || 0, // Лучший счёт из localStorage
    value: 0, // Текущий счёт

    draw: function () {
        ctx.fillStyle = "#FFF";
        ctx.strokeStyle = "#000";

        if (state.current == state.game) {
            ctx.lineWidth = 2;
            ctx.font = "35px Teko";
            ctx.fillText(this.value, cvs.width / 2, 50); // Отображаем текущий счёт
            ctx.strokeText(this.value, cvs.width / 2, 50);
        } else if (state.current == state.over) {
            // Отображаем счёт в конце игры
            ctx.font = "25px Teko";
            ctx.fillText(this.value, 225, 186);
            ctx.strokeText(this.value, 225, 186);
            ctx.fillText(this.best, 225, 228); // Отображаем лучший счёт
            ctx.strokeText(this.best, 225, 228);
        }
    },

    reset: function () {
        this.value = 0; // Сброс текущего счёта
    }
}

// Рисуем все элементы на экране
function draw() {
    ctx.fillStyle = "#70c5ce"; // Цвет фона
    ctx.fillRect(0, 0, cvs.width, cvs.height); // Заполняем фон цветом

    bg.draw(); // Рисуем задний фон
    pipes.draw(); // Рисуем трубы
    fg.draw(); // Рисуем передний фон
    bird.draw(); // Рисуем птицу
    getReady.draw(); // Рисуем экран "Get Ready"
    gameOver.draw(); // Рисуем экран "Game Over"
    score.draw(); // Рисуем счёт
}

// Обновляем элементы игры
function update() {
    bird.update(); // Обновляем положение птицы
    fg.update(); // Обновляем передний фон
    pipes.update(); // Обновляем трубы
}

// Главный игровой цикл
function loop() {
    update();
    draw();
    frames++; // Увеличиваем количество кадров

    requestAnimationFrame(loop); // Рекурсивный вызов для анимации
}
loop(); // Запуск цикла игры
