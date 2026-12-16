//RRHH


$(document).ready(function () {
    // Al hacer clic en el botón de enviar
    $("#send_rh").on("click", function () {
        // Validar el formulario
        if ($("#form_rh")[0].checkValidity()) {
            // Obtener el token reCAPTCHA
            grecaptcha.ready(function () {
                grecaptcha.execute('6Lcu5fwoAAAAAHDhSYwKAeoHew6gT9xNW8fslU0-', { action: 'submit' }).then(function (token) {
                    // Agregar el token al campo oculto
                    $("#recaptchaResponse_RH").val(token);

                    // Obtener el valor del campo de idioma
                    var idioma = $("#rh_pais").val();

                    // Enviar el formulario mediante AJAX
                    $.ajax({
                        type: "POST",
                        url: "/enviar_formulario_rh.php",
                        data: new FormData($("#form_rh")[0]),
                        processData: false,
                        contentType: false,
                        success: function () {
                            var successMessage = getSuccessMessage(idioma);
                            $('#form_success .modal-body').text(successMessage);
                            $('#form_success').modal('show');
                        },
                        error: function (data) {
                            var errorMessage = getErrorMessage(idioma, data);
                            $('#form_success .modal-body').text(errorMessage);
                            $('#form_success').modal('show');
                        }
                    });
                });
            });
        } else {
            // Si el formulario no es válido, mostrar un mensaje de error de validación
            var idioma = $("#rh_pais").val();
            var validationErrorMessage = getValidationErrorMessage(idioma);
            $("#form_success .modal-body").html(validationErrorMessage);
            $("#form_success").modal("show");
        }
    });

    // Función para obtener el mensaje de éxito según el idioma
    function getSuccessMessage(idioma) {
        switch (idioma) {
            case "ar":
                return '¡Hemos recibido tu curriculum y lo tendremos en cuenta para futuras búsquedas acordes a tu perfil. Agradecemos tu interés en formar parte de nuestro equipo!';
            case "cl":
                return 'Hemos recibido tu curriculum y lo tendremos en cuenta para futuras búsquedas acordes a tu perfil. Agradecemos tu interés en formar parte de nuestro equipo!';
            case "int":
                return 'Your resumé has been sent correctly and we will consider it in future positions research.  Thank you for your interest in becaming part of Intek´s team! We’ll get in touch with you as soon as possible.';
            default:
                return 'Hemos recibido tu curriculum y lo tendremos en cuenta para futuras búsquedas acordes a tu perfil. Agradecemos tu interés en formar parte de nuestro equipo!';
        }
    }

    // Función para obtener el mensaje de error según el idioma y el código de error
    function getErrorMessage(idioma, data) {
        switch (idioma) {
            case "ar":
                return 'Hubo un error al enviar su mensaje. Por favor, intente nuevamente más tarde.<br>Cod.: ' + data;
            case "cl":
                return 'Hubo un error al enviar su mensaje. Por favor, intente nuevamente más tarde.<br>Code: ' + data;
            case "int":
                return 'There was an error sending your message. Please try again later.<br>Cod.: ' + data;
            default:
                return 'Hubo un error al enviar su mensaje. Por favor, intente nuevamente más tarde.<br>Cod.: ' + data;
        }
    }

    // Función para obtener el mensaje de error de validación según el idioma
    function getValidationErrorMessage(idioma) {
        switch (idioma) {
            case "ar":
                return "Por favor, complete todos los campos obligatorios.";
            case "cl":
                return "Por favor, complete todos los campos obligatorios.";
            case "int":
                return "Please fill out all required fields.";
            default:
                return "Por favor, complete todos los campos obligatorios.";
        }
    }
});




//CS



$(document).ready(function () {
    // Al hacer clic en el botón de enviar
    $("#send_cs").on("click", function () {
        // Validar el formulario
        if ($("#form_cs")[0].checkValidity()) {
            // Obtener el token reCAPTCHA
            grecaptcha.ready(function () {
                grecaptcha.execute('6Lcu5fwoAAAAAHDhSYwKAeoHew6gT9xNW8fslU0-', { action: 'submit' }).then(function (token) {
                    // Agregar el token al campo oculto
                    $("#recaptchaResponse_CS").val(token);

                    // Obtener el valor del campo de idioma
                    var idioma = $("#cs_pais").val();

                    // Enviar el formulario mediante AJAX
                    $.ajax({
                        type: "POST",
                        url: "/enviar_formulario_cs.php",
                        data: new FormData($("#form_cs")[0]),
                        processData: false,
                        contentType: false,
                        success: function () {
                            var successMessage = getSuccessMessage(idioma);
                            $('#form_success .modal-body').text(successMessage);
                            $('#form_success').modal('show');
                        },
                        error: function (data) {
                            var errorMessage = getErrorMessage(idioma, data);
                            $('#form_success .modal-body').text(errorMessage);
                            $('#form_success').modal('show');
                        }
                    });
                });
            });
        } else {
            // Si el formulario no es válido, mostrar un mensaje de error de validación
            var idioma = $("#cs_pais").val();
            var validationErrorMessage = getValidationErrorMessage(idioma);
            $("#form_success .modal-body").html(validationErrorMessage);
            $("#form_success").modal("show");
        }
    });

    // Función para obtener el mensaje de éxito según el idioma
    function getSuccessMessage(idioma) {
        switch (idioma) {
            case "ar":
                return 'Tu mensaje ha sido enviado correctamente!  Agradecemos tu contacto y te enviaremos una respuesta lo antes posible.';
            case "cl":
                return 'Tu mensaje ha sido enviado correctamente!  Agradecemos tu contacto y te enviaremos una respuesta lo antes posible.';
            case "int":
                return 'Your form has been sent correctly! We’ll get in touch with you soon.';
            default:
                return 'Tu mensaje ha sido enviado correctamente!  Agradecemos tu contacto y te enviaremos una respuesta lo antes posible';
        }
    }

    // Función para obtener el mensaje de error según el idioma y el código de error
    function getErrorMessage(idioma, data) {
        switch (idioma) {
            case "ar":
                return 'Hubo un error al enviar su mensaje. Por favor, intente nuevamente más tarde.<br>Cod.: ' + data;
            case "cl":
                return 'Hubo un error al enviar su mensaje. Por favor, intente nuevamente más tarde.<br>Code: ' + data;
            case "int":
                return 'There was an error sending your message. Please try again later.<br>Cod.: ' + data;
            default:
                return 'Hubo un error al enviar su mensaje. Por favor, intente nuevamente más tarde.<br>Cod.: ' + data;
        }
    }

    // Función para obtener el mensaje de error de validación según el idioma
    function getValidationErrorMessage(idioma) {
        switch (idioma) {
            case "ar":
                return "Por favor, complete todos los campos obligatorios.";
            case "cl":
                return "Por favor, complete todos los campos obligatorios.";
            case "int":
                return "Please fill out all required fields.";
            default:
                return "Por favor, complete todos los campos obligatorios.";
        }
    }
});



//SL



$(document).ready(function () {
    // Al hacer clic en el botón de enviar
    $("#send_sl").on("click", function () {
        // Validar el formulario
        if ($("#form_sl")[0].checkValidity()) {
            // Obtener el token reCAPTCHA
            grecaptcha.ready(function () {
                grecaptcha.execute('6Lcu5fwoAAAAAHDhSYwKAeoHew6gT9xNW8fslU0-', { action: 'submit' }).then(function (token) {
                    // Agregar el token al campo oculto
                    $("#recaptchaResponse_SL").val(token);

                    // Obtener el valor del campo de idioma
                    var idioma = $("#sl_pais").val();

                    // Enviar el formulario mediante AJAX
                    $.ajax({
                        type: "POST",
                        url: "/enviar_formulario_sl.php",
                        data: new FormData($("#form_sl")[0]),
                        processData: false,
                        contentType: false,
                        success: function () {
                            var successMessage = getSuccessMessage(idioma);
                            $('#form_success .modal-body').text(successMessage);
                            $('#form_success').modal('show');
                        },
                        error: function (data) {
                            var errorMessage = getErrorMessage(idioma, data);
                            $('#form_success .modal-body').text(errorMessage);
                            $('#form_success').modal('show');
                        }
                    });
                });
            });
        } else {
            // Si el formulario no es válido, mostrar un mensaje de error de validación
            var idioma = $("#sl_pais").val();
            var validationErrorMessage = getValidationErrorMessage(idioma);
            $("#form_success .modal-body").html(validationErrorMessage);
            $("#form_success").modal("show");
        }
    });

    // Función para obtener el mensaje de éxito según el idioma
    function getSuccessMessage(idioma) {
        switch (idioma) {
            case "ar":
                return 'Tu mensaje ha sido enviado correctamente!  Agradecemos tu contacto y te enviaremos una respuesta lo antes posible!';
            case "cl":
                return 'Tu mensaje ha sido enviado correctamente!  Agradecemos tu contacto y te enviaremos una respuesta lo antes posible!';
            case "int":
                return 'Your form has been sent correctly! We’ll get in touch with you soon.';
            default:
                return 'Hemos recibido tu curriculum y lo tendremos en cuenta para futuras búsquedas acordes a tu perfil. Agradecemos tu interés en formar parte de nuestro equipo!';
        }
    }

    // Función para obtener el mensaje de error según el idioma y el código de error
    function getErrorMessage(idioma, data) {
        switch (idioma) {
            case "ar":
                return 'Hubo un error al enviar su mensaje. Por favor, intente nuevamente más tarde.<br>Cod.: ' + data;
            case "cl":
                return 'Hubo un error al enviar su mensaje. Por favor, intente nuevamente más tarde.<br>Code: ' + data;
            case "int":
                return 'There was an error sending your message. Please try again later.<br>Cod.: ' + data;
            default:
                return 'Hubo un error al enviar su mensaje. Por favor, intente nuevamente más tarde.<br>Cod.: ' + data;
        }
    }

    // Función para obtener el mensaje de error de validación según el idioma
    function getValidationErrorMessage(idioma) {
        switch (idioma) {
            case "ar":
                return "Por favor, complete todos los campos obligatorios.";
            case "cl":
                return "Por favor, complete todos los campos obligatorios.";
            case "int":
                return "Please fill out all required fields.";
            default:
                return "Por favor, complete todos los campos obligatorios.";
        }
    }
});