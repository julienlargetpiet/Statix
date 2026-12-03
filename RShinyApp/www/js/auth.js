$(document).on("shiny:inputchanged", function (event) {

    if (
        event.name === "auth-go_auth" &&
        event.value > 0
    ) {
        document.querySelector("#auth-user_input")
            ?.classList.add("auth-loading");
    }

});


$(document).on("shiny:idle shiny:disconnected", function () {

    document.querySelector("#auth-user_input")
        ?.classList.remove("auth-loading");

});
