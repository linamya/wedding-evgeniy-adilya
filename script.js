
/* =========================================================
   GOOGLE APPS SCRIPT
========================================================= */

const WORKER_URL = "https://script.google.com/macros/s/AKfycbwhAyea60p8a-Hf_BpDam8IYnUDuP1SWH1WU-aNU2mlOABLzyf5CCiG9wHzGB92bF56Cg/exec";


/* =========================================================
   ПЛАВНОЕ ПОЯВЛЕНИЕ ТЕКСТА
========================================================= */

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(

    (entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                revealObserver.unobserve(entry.target);

            }

        });

    },

    {
        threshold: 0.35,
        rootMargin: "0px 0px -10% 0px"
    }

);

revealElements.forEach((element) => {

    revealObserver.observe(element);

});


/* =========================================================
   АНИМАЦИЯ ДАТЫ
========================================================= */

const dateTitle = document.querySelector(".date-title");

if (dateTitle) {

    const dateObserver = new IntersectionObserver(

        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    dateObserver.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.3
        }

    );

    dateObserver.observe(dateTitle);

}


/* =========================================================
   ТАЙМЕР ДО СВАДЬБЫ
========================================================= */

/*
    Евгений и Адиля
    8 января 2027 года
    14:00 по московскому времени
*/

const weddingDate = new Date("2027-01-08T14:00:00+03:00");


/* ПРЕДЫДУЩИЕ ЗНАЧЕНИЯ */

const previousValues = {
    days: null,
    hours: null,
    minutes: null,
    seconds: null
};


/* =========================================================
   ОБНОВЛЕНИЕ ТАЙМЕРА
========================================================= */

function updateCountdown() {

    const now = new Date();

    const difference =
        weddingDate.getTime() - now.getTime();


    if (difference <= 0) {

        updateCalendarUnit("days", 0);
        updateCalendarUnit("hours", 0);
        updateCalendarUnit("minutes", 0);
        updateCalendarUnit("seconds", 0);

        return;

    }


    const totalSeconds = Math.floor(difference / 1000);


    const days = Math.floor(
        totalSeconds / (60 * 60 * 24)
    );

    const hours = Math.floor(
        (totalSeconds % (60 * 60 * 24)) / (60 * 60)
    );

    const minutes = Math.floor(
        (totalSeconds % (60 * 60)) / 60
    );

    const seconds = totalSeconds % 60;


    updateCalendarUnit("days", days);

    updateCalendarUnit("hours", hours);

    updateCalendarUnit("minutes", minutes);

    updateCalendarUnit("seconds", seconds);

}


/* =========================================================
   АНИМАЦИЯ ПЕРЕЛИСТЫВАНИЯ КАЛЕНДАРЯ
========================================================= */

function updateCalendarUnit(id, number) {

    const element = document.getElementById(id);

    if (!element) return;


    const sheet = element.closest(".calendar-sheet");

    if (!sheet) {

        element.textContent =
            String(number).padStart(2, "0");

        return;

    }


    const newValue = String(number).padStart(2, "0");


    /* ПЕРВЫЙ ЗАПУСК */

    if (previousValues[id] === null) {

        element.textContent = newValue;

        const nextNumber = sheet.querySelector(
            ".calendar-sheet-next span"
        );

        if (nextNumber) {

            nextNumber.textContent = newValue;

        }

        previousValues[id] = newValue;

        return;

    }


    /* ЕСЛИ ЧИСЛО НЕ ИЗМЕНИЛОСЬ */

    if (previousValues[id] === newValue) {

        return;

    }


    const currentSheet = sheet.querySelector(
        ".calendar-sheet-current"
    );

    const nextSheet = sheet.querySelector(
        ".calendar-sheet-next"
    );


    if (!currentSheet || !nextSheet) {

        return;

    }


    const currentNumber =
        currentSheet.querySelector("span");

    const nextNumber =
        nextSheet.querySelector("span");


    if (!currentNumber || !nextNumber) {

        return;

    }


    nextNumber.textContent = newValue;


    sheet.classList.remove("flipping");

    void sheet.offsetWidth;

    sheet.classList.add("flipping");


    setTimeout(() => {

        currentNumber.textContent = newValue;

        sheet.classList.remove("flipping");

    }, 720);


    previousValues[id] = newValue;

}


/* =========================================================
   ЗАПУСК ТАЙМЕРА
========================================================= */

updateCountdown();

setInterval(updateCountdown, 1000);


/* =========================================================
   ВЫВОД ЧИСЕЛ
========================================================= */

function setNumber(id, number) {

    const element = document.getElementById(id);

    if (!element) return;

    element.textContent = String(number).padStart(2, "0");

}


/* =========================================================
   АНКЕТА ГОСТЯ — ОТПРАВКА В VK ЧЕРЕЗ GOOGLE APPS SCRIPT
========================================================= */

const guestForm =
    document.querySelector(".guest-form-fields");

const successModal =
    document.querySelector(".success-modal");

const submitButton =
    document.querySelector(".form-submit");


let isSubmitting = false;


if (guestForm) {

    guestForm.addEventListener("submit", async function (event) {

        event.preventDefault();


        /* ЗАЩИТА ОТ ПОВТОРНОГО НАЖАТИЯ */

        if (isSubmitting) {

            return;

        }


        /* ПОЛУЧАЕМ ДАННЫЕ АНКЕТЫ */

        const formData = new FormData(guestForm);


        const name = String(
            formData.get("guest-name") || ""
        ).trim();


        const attendance = String(
            formData.get("attendance") || ""
        ).trim();


        /* ПРОВЕРКА ОБЯЗАТЕЛЬНЫХ ПОЛЕЙ */

        if (name.length < 2) {

            alert("Пожалуйста, укажите ваше ФИО.");

            return;

        }


        if (!["Да", "Нет"].includes(attendance)) {

            alert("Пожалуйста, укажите, сможете ли вы присутствовать.");

            return;

        }


        /* ДАННЫЕ ДЛЯ GOOGLE APPS SCRIPT */

        const data = {

            name: name,

            attendance: attendance

        };


        /* БЛОКИРУЕМ КНОПКУ НА ВРЕМЯ ОТПРАВКИ */

        isSubmitting = true;

        const originalButtonText = submitButton
            ? submitButton.textContent
            : "ОТПРАВИТЬ";


        if (submitButton) {

            submitButton.disabled = true;

            submitButton.textContent = "ОТПРАВЛЯЕМ...";

            submitButton.style.opacity = "0.65";

            submitButton.style.cursor = "wait";

        }


        /* ОТПРАВЛЯЕМ АНКЕТУ */

        const controller = new AbortController();

        const timeoutId = setTimeout(() => {

            controller.abort();

        }, 35000);


        try {

            const response = await fetch(WORKER_URL, {

                method: "POST",

                redirect: "follow",

                headers: {

                    "Content-Type": "text/plain;charset=UTF-8"

                },

                body: JSON.stringify(data),

                signal: controller.signal

            });


            const result = await response.json();


            /* ПРОВЕРЯЕМ ОТВЕТ GOOGLE APPS SCRIPT */

            if (!response.ok || result.ok !== true) {

                throw new Error(

                    result.error ||
                    "Не удалось отправить анкету."

                );

            }


            /* УСПЕШНАЯ ОТПРАВКА */

            guestForm.reset();


            if (successModal) {

                successModal.classList.add("visible");

            } else {

                alert("Спасибо! Ваша анкета успешно отправлена.");

            }


        } catch (error) {

            console.error(
                "Ошибка отправки анкеты:",
                error
            );


            if (error.name === "AbortError") {

                alert(
                    "Не удалось получить подтверждение отправки. " +
                    "Пожалуйста, попробуйте ещё раз немного позже."
                );

            } else {

                alert(
                    "Не удалось отправить анкету. " +
                    "Пожалуйста, проверьте подключение к интернету " +
                    "и попробуйте ещё раз."
                );

            }


        } finally {

            clearTimeout(timeoutId);


            /* ВОЗВРАЩАЕМ КНОПКУ В ИСХОДНОЕ СОСТОЯНИЕ */

            isSubmitting = false;


            if (submitButton) {

                submitButton.disabled = false;

                submitButton.textContent = originalButtonText;

                submitButton.style.opacity = "";

                submitButton.style.cursor = "";

            }

        }

    });

}


/* =========================================================
   ЗАКРЫТИЕ ОКНА УСПЕШНОЙ ОТПРАВКИ
========================================================= */

const successClose =
    document.querySelector(".success-close");


if (successClose && successModal) {

    successClose.addEventListener("click", function () {

        successModal.classList.remove("visible");

    });

}


/* =========================================================
   ОТКРЫТИЕ ПРИГЛАШЕНИЯ
========================================================= */

const curtainScreen =
    document.getElementById("curtainScreen");

const weddingMusic =
    document.getElementById("weddingMusic");


if (curtainScreen) {

    curtainScreen.addEventListener(

        "click",

        function () {

            /* ЗАПУСК МУЗЫКИ */

            if (weddingMusic) {

                weddingMusic.volume = 0;

                const playPromise = weddingMusic.play();


                if (playPromise !== undefined) {

                    playPromise

                        .then(() => {

                            let volume = 0;

                            const fadeInMusic = setInterval(() => {

                                volume += 0.04;

                                if (volume >= 1) {

                                    volume = 1;

                                    clearInterval(fadeInMusic);

                                }

                                weddingMusic.volume = volume;

                            }, 80);

                        })

                        .catch(() => {

                            /* БРАУЗЕР ЗАБЛОКИРОВАЛ ЗВУК */

                        });

                }

            }


            /* ОТКРЫТИЕ ЗАНАВЕСА */

            curtainScreen.classList.add("open");


            /* АНИМАЦИЯ ГЛАВНОГО ЭКРАНА */

            setTimeout(() => {

                const hero = document.querySelector(".hero");

                if (hero) {

                    hero.classList.add("hero-start");

                }

            }, 1000);

        },

        { once: true }

    );

}
