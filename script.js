$(document).ready(function() {
    // Variables para los botones
    const $lightModeBtn = $('#lightMode');
    const $darkModeBtn = $('#darkMode');
    const $body = $('body');
    
    // Verificar si hay una preferencia guardada en localStorage
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Aplicar tema inicial
    if (savedTheme) {
        applyTheme(savedTheme);
    } else if (systemPrefersDark) {
        applyTheme('dark');
    } else {
        applyTheme('light');
    }
    
    // Event listener para el botón de modo claro
    $lightModeBtn.on('click', function() {
        applyTheme('light');
        saveThemePreference('light');
        animateButtonClick($(this));
        showThemeChangeNotification('Modo claro activado', 'light');
    });
    
    // Event listener para el botón de modo oscuro
    $darkModeBtn.on('click', function() {
        applyTheme('dark');
        saveThemePreference('dark');
        animateButtonClick($(this));
        showThemeChangeNotification('Modo oscuro activado', 'dark');
    });
    
    // Función para aplicar el tema
    function applyTheme(theme) {
        if (theme === 'dark') {
            $body.attr('data-theme', 'dark');
            $darkModeBtn.addClass('active');
            $lightModeBtn.removeClass('active');
            
            // Cambiar Bootstrap classes para modo oscuro
            $('.navbar').removeClass('navbar-light').addClass('navbar-dark');
            $('.table').addClass('table-dark');
            $('.card').addClass('text-white');
            
        } else {
            $body.removeAttr('data-theme');
            $lightModeBtn.addClass('active');
            $darkModeBtn.removeClass('active');
            
            // Cambiar Bootstrap classes para modo claro
            $('.navbar').removeClass('navbar-dark').addClass('navbar-light');
            $('.table').removeClass('table-dark');
            $('.card').removeClass('text-white');
        }
        
        // Actualizar imagen según el tema
        updateImageForTheme(theme);
        
        // Trigger evento personalizado para otros posibles listeners
        $(document).trigger('themeChanged', [theme]);
    }
    
    // Función para guardar la preferencia del tema
    function saveThemePreference(theme) {
        localStorage.setItem('theme', theme);
    }
    
    // Función para animar el click del botón
    function animateButtonClick($button) {
        $button.addClass('active');
        
        // Crear efecto de ripple
        const $ripple = $('<span class="ripple"></span>');
        $button.append($ripple);
        
        // Remover el ripple después de la animación
        setTimeout(() => {
            $ripple.remove();
        }, 600);
    }
    
    // Función para mostrar notificación de cambio de tema
    function showThemeChangeNotification(message, theme) {
        // Crear elemento de notificación
        const $notification = $(`
            <div class="theme-notification ${theme}">
                <i class="bi ${theme === 'dark' ? 'bi-moon-fill' : 'bi-sun-fill'}"></i>
                <span>${message}</span>
            </div>
        `);
        
        // Agregar al body
        $body.append($notification);
        
        // Mostrar con animación
        setTimeout(() => {
            $notification.addClass('show');
        }, 10);
        
        // Ocultar después de 3 segundos
        setTimeout(() => {
            $notification.removeClass('show');
            setTimeout(() => {
                $notification.remove();
            }, 300);
        }, 3000);
    }
    
    // Función para actualizar imagen según el tema
    function updateImageForTheme(theme) {
        const $mainImage = $('.main-image');
        let newSrc;
        
        if (theme === 'dark') {
            // Imagen más oscura/nocturna para modo oscuro
            newSrc = 'https://picsum.photos/800/400?random=2&night';
        } else {
            // Imagen más clara/diurna para modo claro
            newSrc = 'https://picsum.photos/800/400?random=1&day';
        }
        
        // Cambiar imagen con efecto de fade
        $mainImage.fadeOut(200, function() {
            $(this).attr('src', newSrc).fadeIn(200);
        });
    }
    
    // Listener para cambios en la preferencia del sistema
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
        if (!localStorage.getItem('theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });
    
    // Función para alternar tema (útil para atajos de teclado)
    function toggleTheme() {
        const currentTheme = $body.attr('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
        saveThemePreference(newTheme);
    }
    
    // Atajo de teclado Ctrl+Shift+T para alternar tema
    $(document).on('keydown', function(e) {
        if (e.ctrlKey && e.shiftKey && e.key === 'T') {
            e.preventDefault();
            toggleTheme();
        }
    });
    
    // Efectos adicionales para mejorar la experiencia
    
    // Efecto hover mejorado para las cards
    $('.custom-card').hover(
        function() {
            $(this).css('transform', 'translateY(-8px) scale(1.02)');
        },
        function() {
            $(this).css('transform', 'translateY(0) scale(1)');
        }
    );
    
    // Efecto de parallax desactivado - la imagen permanece fija
    // $(window).scroll(function() {
    //     const scrolled = $(this).scrollTop();
    //     const parallax = $('.main-image');
    //     const speed = scrolled * 0.5;
    //     
    //     parallax.css('transform', 'translateY(' + speed + 'px)');
    // });
    
    // Animación de entrada para las filas de la tabla
    $('.custom-table tbody tr').each(function(index) {
        $(this).css({
            'opacity': '0',
            'transform': 'translateX(-30px)'
        }).delay(index * 100).animate({
            'opacity': '1'
        }, 300, function() {
            $(this).css('transform', 'translateX(0)');
        });
    });
    
    // Smooth scroll para navegación interna (si se añaden anclas)
    $('a[href^="#"]').on('click', function(e) {
        e.preventDefault();
        const target = $($(this).attr('href'));
        if (target.length) {
            $('html, body').animate({
                scrollTop: target.offset().top - 100
            }, 800, 'swing');
        }
    });
    
    // Función para exportar configuración del tema (función adicional)
    window.exportThemeConfig = function() {
        const config = {
            theme: localStorage.getItem('theme') || 'light',
            timestamp: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(config, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = 'theme-config.json';
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };
    
    // Log para debugging
    console.log('🎨 Sistema de temas cargado correctamente');
    console.log('💡 Usa Ctrl+Shift+T para alternar entre temas');
    console.log('📱 El tema se adapta automáticamente a las preferencias del sistema');
});

// CSS adicional para notificaciones y efectos (se inyecta dinámicamente)
$(document).ready(function() {
    const additionalCSS = `
        <style>
            .theme-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                z-index: 1050;
                transform: translateX(100%);
                transition: transform 0.3s ease;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            }
            
            .theme-notification.light {
                background: rgba(255, 193, 7, 0.9);
                color: #000;
            }
            
            .theme-notification.dark {
                background: rgba(52, 58, 64, 0.9);
                color: #fff;
            }
            
            .theme-notification.show {
                transform: translateX(0);
            }
            
            .ripple {
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                width: 0;
                height: 0;
                animation: ripple-effect 0.6s ease-out;
                pointer-events: none;
            }
            
            @keyframes ripple-effect {
                to {
                    width: 200px;
                    height: 200px;
                    opacity: 0;
                }
            }
            
            .btn {
                position: relative;
                overflow: hidden;
            }
        </style>
    `;
    
    $('head').append(additionalCSS);
});