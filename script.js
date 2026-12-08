
/* ПЛАВНОЕ ПОЯВЛЕНИЕ ТЕКСТА */

const revealElements =
    document.querySelectorAll(".reveal");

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


/* АНИМАЦИЯ ДАТЫ */

const dateTitle =
    document.querySelector(".date-title");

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


/* ТАЙМЕР ОБРАТНОГО ОТСЧЁТА */

const weddingDate =
    new Date("2027-01-08T14:00:00+03:00");


const previousValues = {
    days: null,
    hours: null,
    minutes: null,
    seconds: null
};


/* ОБНОВЛЕНИЕ ТАЙМЕРА */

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

    const totalSeconds =
        Math.floor(difference / 1000);

    const days =
        Math.floor(
            totalSeconds / (60 * 60 * 24)
        );

    const hours =
        Math.floor(
            (totalSeconds % (60 * 60 * 24)) /
            (60 * 60)
        );

    const minutes =
        Math.floor(
            (totalSeconds % (60 * 60)) / 60
        );

    const seconds =
        totalSeconds % 60;

    updateCalendarUnit("days", days);
    updateCalendarUnit("hours", hours);
    updateCalendarUnit("minutes", minutes);
    updateCalendarUnit("seconds", seconds);

}


/* ПЕРЕЛИСТЫВАНИЕ ЛИСТА КАЛЕНДАРЯ */

function updateCalendarUnit(id, number) {

    const element =
        document.getElementById(id);

    if (!element) return;

    const sheet =
        element.closest(".calendar-sheet");

    if (!sheet) {

        element.textContent =
            String(number).padStart(2, "0");

        return;

    }

    const newValue =
        String(number).padStart(2, "0");


    /* ПЕРВЫЙ ЗАПУСК */

    if (previousValues[id] === null) {

        element.textContent = newValue;

        const nextNumber =
            sheet.querySelector(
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


    const currentSheet =
        sheet.querySelector(
            ".calendar-sheet-current"
        );

    const nextSheet =
        sheet.querySelector(
            ".calendar-sheet-next"
        );

    if (!currentSheet || !nextSheet) return;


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


/* ЗАПУСК ТАЙМЕРА */

updateCountdown();

setInterval(updateCountdown, 1000);


/* ВЫВОД ЧИСЕЛ */

function setNumber(id, number) {

    const element =
        document.getElementById(id);

    if (!element) return;

    element.textContent =
        String(number).padStart(2, "0");

}


/* =========================================================
   АНКЕТА ГОСТЯ — ОТПРАВКА В VK ЧЕРЕЗ CLOUDFLARE
========================================================= */

const RSVP_WORKER_URL =
    "https://swan-evg-vk.awsjfe.workers.dev/";


const guestForm =
    document.querySelector(".guest-form-fields");

const successModal =
    document.querySelector(".success-modal");

const successClose =
    document.querySelector(".success-close");


if (guestForm && successModal) {

    const submitButton =
        guestForm.querySelector(".form-submit");


    /* СОЗДАЁМ СООБЩЕНИЕ ОБ ОШИБКЕ */

    const formStatus =
        document.createElement("p");

    formStatus.setAttribute("role", "status");

    formStatus.setAttribute("aria-live", "polite");

    formStatus.style.cssText = [

        "display:none",

        "font-family:Georgia,serif",

        "font-size:15px",

        "line-height:1.4",

        "text-align:center",

        "margin:18px 10px 0",

        "color:#71142E"

    ].join(";");


    submitButton.insertAdjacentElement(
        "afterend",
        formStatus
    );


    let isSending = false;


    function showError(message) {

        formStatus.textContent = message;

        formStatus.style.display = "block";

    }


    /* ОТПРАВКА АНКЕТЫ */

    guestForm.addEventListener(

        "submit",

        async function (event) {

            event.preventDefault();


            /* ЗАЩИТА ОТ ПОВТОРНОЙ ОТПРАВКИ */

            if (isSending) return;

            if (!guestForm.reportValidity()) return;


            /* ФИО ГОСТЯ */

            const name =
                guestForm
                    .querySelector("#guest-name")
                    .value.trim();


            /* ПРИСУТСТВИЕ НА СВАДЬБЕ */

            const selectedAttendance =
                guestForm.querySelector(
                    'input[name="attendance"]:checked'
                );

            let attendance =
                selectedAttendance
                    ? selectedAttendance.value
                    : "";


            if (attendance === "Yes") {
                attendance = "Да";
            }

            if (attendance === "No") {
                attendance = "Нет";
            }


            /* ПРОВЕРКА ОБЯЗАТЕЛЬНЫХ ПОЛЕЙ */

            if (

                name.length < 2 ||

                !["Да", "Нет"].includes(attendance)

            ) {

                showError(
                    "Пожалуйста, заполните все обязательные поля анкеты."
                );

                return;

            }


            /* БЛОКИРУЕМ КНОПКУ */

            isSending = true;

            submitButton.disabled = true;

            submitButton.textContent = "ОТПРАВКА...";

            submitButton.style.opacity = "0.7";

            formStatus.style.display = "none";


            /* ОГРАНИЧЕНИЕ ВРЕМЕНИ ОЖИДАНИЯ */

            const controller =
                new AbortController();

            const timeout = setTimeout(
                () => controller.abort(),
                18000
            );


            try {

                /* ОТПРАВЛЯЕМ ДАННЫЕ В CLOUDFLARE */

                const response = await fetch(

                    RSVP_WORKER_URL,

                    {

                        method: "POST",

                        mode: "cors",

                        headers: {

                            "Content-Type":
                                "application/json"

                        },

                        body: JSON.stringify({

                            name: name,

                            attendance: attendance

                        }),

                        signal: controller.signal

                    }

                );


                const result =
                    await response.json();


                /* ПРОВЕРЯЕМ УСПЕШНОСТЬ ОТПРАВКИ */

                if (

                    !response.ok ||

                    result.ok !== true

                ) {

                    throw new Error(
                        result.error ||
                        "Ошибка отправки"
                    );

                }


                /* ОЧИЩАЕМ АНКЕТУ */

                guestForm.reset();

                formStatus.style.display = "none";


                /* ПОКАЗЫВАЕМ ОКНО «СПАСИБО» */

                successModal.classList.add("visible");


            } catch (error) {

                console.error(
                    "Ошибка отправки анкеты:",
                    error
                );

                showError(

                    "Не удалось отправить анкету. " +

                    "Проверьте интернет и попробуйте снова."

                );


            } finally {

                clearTimeout(timeout);

                isSending = false;

                submitButton.disabled = false;

                submitButton.textContent = "ОТПРАВИТЬ";

                submitButton.style.opacity = "";

            }

        }

    );

}


/* ЗАКРЫТИЕ ОКНА УСПЕШНОЙ ОТПРАВКИ */

if (successClose && successModal) {

    successClose.addEventListener(

        "click",

        function () {

            successModal.classList.remove("visible");

        }

    );

}


/* ОТКРЫТИЕ ПРИГЛАШЕНИЯ */

const curtainScreen =
    document.getElementById("curtainScreen");

const weddingMusic =
    document.getElementById("weddingMusic");


if (curtainScreen) {

    curtainScreen.addEventListener(

        "click",

        function () {


            /* ЗАПУСКАЕМ МУЗЫКУ */

            if (weddingMusic) {

                weddingMusic.volume = 0;

                const playPromise =
                    weddingMusic.play();


                if (playPromise !== undefined) {

                    playPromise

                        .then(() => {

                            let volume = 0;

                            const fadeInMusic =
                                setInterval(() => {

                                    volume += 0.04;

                                    if (volume >= 1) {

                                        volume = 1;

                                        clearInterval(
                                            fadeInMusic
                                        );

                                    }

                                    weddingMusic.volume =
                                        volume;

                                }, 80);

                        })

                        .catch(() => {

                            /* Браузер заблокировал звук */

                        });

                }

            }


            /* ОТКРЫВАЕМ ЗАНАВЕС */

            curtainScreen.classList.add("open");


            /* АНИМАЦИЯ ГЛАВНОГО ЭКРАНА */

            setTimeout(() => {

                const hero =
                    document.querySelector(".hero");

                if (hero) {

                    hero.classList.add("hero-start");

                }

            }, 1000);

        },

        { once: true }

    );

}
