// ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initPressureSlider();
    initLabExperiment();
    initBackToTop();
    initMenuToggle();
});

// НАВИГАЦИЯ ПО СТРАНИЦАМ
function initNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    
    navButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Убираем активный класс у всех кнопок
            navButtons.forEach(btn => btn.classList.remove('active'));
            
            // Добавляем активный класс текущей кнопке
            this.classList.add('active');
            
            // Скрываем все страницы
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
            });
            
            // Показываем нужную страницу
            const targetId = this.getAttribute('href').substring(1);
            document.getElementById(targetId).classList.add('active');
            
            // Прокручиваем к началу страницы
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

// МЕНЮ ДЛЯ МОБИЛЬНЫХ УСТРОЙСТВ
function initMenuToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const navList = document.querySelector('.nav-list');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navList.classList.toggle('active');
        });
        
        // Закрываем меню при клике на ссылку
        document.querySelectorAll('.nav-btn').forEach(link => {
            link.addEventListener('click', function() {
                navList.classList.remove('active');
            });
        });
    }
}

// ПОЛЗУНОК ДАВЛЕНИЯ - ПРАВИЛЬНЫЙ РАСЧЕТ
function initPressureSlider() {
    const pressureSlider = document.getElementById('pressureSlider');
    const pressureValue = document.getElementById('pressureValue');
    const boilingTemp = document.getElementById('boilingTemp');
    const thermometerMercury = document.getElementById('thermometerMercury');
    
    if (!pressureSlider) return;
    
    // Функция для расчета температуры кипения в зависимости от давления
    function calculateBoilingPoint(pressure_kPa) {
        // Используем аппроксимацию для воды в диапазоне 10-200 кПа
        // Основная формула: T = 100 + (P - 101.3) * 0.34
        // Но для более точных значений используем кусочно-линейную аппроксимацию
        
        if (pressure_kPa < 30) {
            // Очень низкое давление
            return 20 + (pressure_kPa - 10) * 2.6;
        } else if (pressure_kPa < 60) {
            // Низкое давление (горы)
            return 46 + (pressure_kPa - 30) * 1.33;
        } else if (pressure_kPa < 101.3) {
            // Ниже нормального
            return 86 + (pressure_kPa - 60) * 0.34;
        } else if (pressure_kPa < 150) {
            // Выше нормального
            return 100 + (pressure_kPa - 101.3) * 0.34;
        } else {
            // Высокое давление
            return 116.5 + (pressure_kPa - 150) * 0.23;
        }
    }
    
    // Обработчик изменения ползунка
    pressureSlider.addEventListener('input', function() {
        const pressure = parseFloat(this.value);
        
        // Рассчитываем температуру кипения
        const temp = calculateBoilingPoint(pressure);
        
        // Обновляем отображаемые значения
        if (pressureValue) pressureValue.textContent = pressure.toFixed(1);
        if (boilingTemp) boilingTemp.textContent = temp.toFixed(1);
        
        // Обновляем столбик термометра
        if (thermometerMercury) {
            // Масштабируем от 0 до 150°C
            const mercuryHeight = Math.min(100, Math.max(0, (temp / 150) * 100));
            thermometerMercury.style.height = `${mercuryHeight}%`;
        }
    });
    
    // Инициализация начальных значений
    pressureSlider.dispatchEvent(new Event('input'));
}

// ЛАБОРАТОРНАЯ РАБОТА
function initLabExperiment() {
    const decreaseBtn = document.querySelector('.decrease-pressure');
    const increaseBtn = document.querySelector('.increase-pressure');
    const labPressure = document.getElementById('labPressure');
    const expPressure = document.getElementById('expPressure');
    const expTemp = document.getElementById('expTemp');
    
    if (!decreaseBtn || !increaseBtn) return;
    
    let currentPressure = 101.3; // Начальное давление в кПа
    
    // Функция для расчета температуры (такая же, как в основном ползунке)
    function calculateBoilingPoint(pressure) {
        if (pressure < 30) {
            return 20 + (pressure - 10) * 2.6;
        } else if (pressure < 60) {
            return 46 + (pressure - 30) * 1.33;
        } else if (pressure < 101.3) {
            return 86 + (pressure - 60) * 0.34;
        } else if (pressure < 150) {
            return 100 + (pressure - 101.3) * 0.34;
        } else {
            return 116.5 + (pressure - 150) * 0.23;
        }
    }
    
    // Функция обновления отображения
    function updateExperiment() {
        const temp = calculateBoilingPoint(currentPressure);
        
        if (labPressure) labPressure.textContent = `${currentPressure.toFixed(1)} кПа`;
        if (expPressure) expPressure.textContent = `${currentPressure.toFixed(1)} кПа`;
        if (expTemp) expTemp.textContent = `${temp.toFixed(1)} °C`;
        
        // Обновляем анимацию пузырьков в зависимости от температуры
        updateBubbleAnimation(temp);
    }
    
    // Обработчики кнопок
    decreaseBtn.addEventListener('click', function() {
        currentPressure = Math.max(10, currentPressure - 10);
        updateExperiment();
    });
    
    increaseBtn.addEventListener('click', function() {
        currentPressure = Math.min(200, currentPressure + 10);
        updateExperiment();
    });
    
    // Инициализация
    updateExperiment();
    
    // Функция для обновления анимации пузырьков
    function updateBubbleAnimation(temp) {
        const bubbles = document.querySelectorAll('.bubble');
        const intensity = Math.max(0, Math.min(1, (temp - 80) / 40));
        
        bubbles.forEach((bubble, index) => {
            // Увеличиваем скорость пузырьков при более высокой температуре
            const duration = 3 - (intensity * 2);
            bubble.style.animationDuration = `${duration}s`;
            
            // Задержка для разных пузырьков
            bubble.style.animationDelay = `${index * 0.3}s`;
            
            // Видимость пузырьков
            if (temp < 90) {
                bubble.style.opacity = '0.3';
            } else if (temp < 100) {
                bubble.style.opacity = '0.6';
            } else {
                bubble.style.opacity = '1';
            }
        });
    }
}

// КНОПКА "НАВЕРХ"
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (!backToTopBtn) return;
    
    // Показываем/скрываем кнопку при прокрутке
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });
    
    // Прокрутка к началу страницы
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// АНИМАЦИЯ ПРИ ЗАГРУЗКЕ
function initAnimations() {
    // Анимация для молекул испарения
    const molecules = document.querySelectorAll('.molecule');
    molecules.forEach((molecule, index) => {
        molecule.style.animationDelay = `${index * 0.5}s`;
    });
    
    // Анимация для пузырьков кипения
    const bubbles = document.querySelectorAll('.bubble');
    bubbles.forEach((bubble, index) => {
        bubble.style.animationDelay = `${index * 0.3}s`;
    });
}

// ЗАПУСК АНИМАЦИЙ ПРИ ЗАГРУЗКЕ
setTimeout(initAnimations, 500);