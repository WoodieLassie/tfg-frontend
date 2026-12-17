# Core:

- Hacer todas las features nuevas del backend: chats, admin panel
- Modificado de biografia, username y password (botones solo disponibles si userId es igual al prop de id de profile)
- Subida de imágenes en todo lo que lo permita (show, user...)
- Autenticación en routing -> check de roles
- (Questioning) Fusionar Show, Season y Episode, con la estructura de Figma. Character y Actor permanecen separados
- Implementar borrado de comentarios (posible con todos si userRole es Admin, posible solo con los tuyos si userRole es User)
- Ubicaciones de botones para acceder al admin panel y notas sobre el funcionamiento del mismo:
    - Navbar: Que redireccione a /admin sin objectType y que ahi te de a elegir qué tipo de elemento crear
    - Search: Boton para añadir nuevos shows
    - Show y Season: Boton para añadir nueva Season y Episode respectivamente (ya hecho)
    - Show, Season, Episode, Character y Actor: Boton para editar elemento (redirecciona a url con la prop de id)
    - NOTA: No se permitira la edición del showId y seasonId. Habría que cambiar esto en el backend
    - NOTA 2: Para Character y Actor va a ser necesario pensar como hacer la interfaz para el input de varios personajes y actores

# Validación y error handling

- Try/catch en todas las peticiones al servidor, para validar que el servidor pueda fallar
- Validación en todos los botones con api requests y formularios de la página (tanto validación de campos como de status codes)
- Esconder errores 400 de la consola del navegador
- Crear mensajes de error en Recommendation (cambiar console logs por FormError)
- Handling de errores 401 para cuando el server reinicia y el token deja de ser válido (emit en app.vue para error 401 que deslogee al usuario)
- Composable de "Validate". Argumentos: Regex, MaxLength. Return true o false

# Optimización

- No mandar peticiones innecesarias, como por ejemplo, revisar los favoritos de un usuario si no hay usuario loggeado
- Solucionar que el boton de log in / profile haga "flicker" mientras carga la pagina despues de actualizar --> v-cloak (https://stackoverflow.com/questions/41847096/html-tags-containing-vue-js-v-if-and-v-for-directives-flash-at-loading)
- Convertir a componentes cosas que se puedan (show cards, user info, show info...)

# QoL

- Autofill de formularios de edición de admin panel (mandar todo el objeto (show, etc) de alguna manera al panel)
- Mostrar nombre de show en Recommend (mandar el nombre de alguna manera a la pagina de recomendaciones)

Solución --> cacheStore en Pinia. También se pueden optimizar muchas cosas con esto jeje