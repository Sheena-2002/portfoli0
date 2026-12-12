/*===== MENU SHOW =====*/ 
const showMenu = (toggleId, navId) =>{
    const toggle = document.getElementById(toggleId),
    nav = document.getElementById(navId)

    if(toggle && nav){
        toggle.addEventListener('click', ()=>{
            nav.classList.toggle('show')
        })
    }
}
showMenu('nav-toggle','nav-menu')

/*==================== REMOVE MENU MOBILE ====================*/
const navLink = document.querySelectorAll('.nav__link')

function linkAction(){
    const navMenu = document.getElementById('nav-menu')
    // When we click on each nav__link, we remove the show-menu class
    navMenu.classList.remove('show')
}
navLink.forEach(n => n.addEventListener('click', linkAction))

/*===== POINTER-RESPONSIVE DOT MATRIX =====*/
const dotMatrixNames = document.querySelectorAll('.home__title-color')

dotMatrixNames.forEach(dotMatrixName => {
    const dotCanvas = document.createElement('canvas')
    const dotContext = dotCanvas.getContext('2d')

    if (!dotContext) return

    const dotColor = getComputedStyle(dotMatrixName).color
    const dotText = dotMatrixName.textContent.trim()
    const gridSpacing = 3.5
    const interactionRadius = 72
    const maxDisplacement = 7
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dots = []
    let canvasWidth = 0
    let canvasHeight = 0
    let pixelRatio = 1
    let pointer = null
    let animationFrame = 0

    dotCanvas.className = 'home__title-dots'
    dotCanvas.setAttribute('aria-hidden', 'true')
    dotMatrixName.classList.add('home__title-color--interactive')
    dotMatrixName.appendChild(dotCanvas)

    const drawDots = () => {
        animationFrame = 0
        dotContext.clearRect(0, 0, canvasWidth, canvasHeight)
        dotContext.fillStyle = dotColor
        let dotsMoving = false

        dots.forEach(dot => {
            let targetX = dot.baseX
            let targetY = dot.baseY
            let targetRadius = dot.baseRadius

            if (pointer && !reduceMotion) {
                const dx = dot.baseX - pointer.x
                const dy = dot.baseY - pointer.y
                const distance = Math.hypot(dx, dy)

                if (distance < interactionRadius) {
                    const influence = 1 - distance / interactionRadius
                    if (distance > 0) {
                        targetX += (dx / distance) * maxDisplacement * influence
                        targetY += (dy / distance) * maxDisplacement * influence
                    }
                    targetRadius += 1.2 * influence
                }
            }

            targetX = Math.max(targetRadius, Math.min(canvasWidth - targetRadius, targetX))
            targetY = Math.max(targetRadius, Math.min(canvasHeight - targetRadius, targetY))
            dot.x += (targetX - dot.x) * 0.24
            dot.y += (targetY - dot.y) * 0.24
            dot.radius += (targetRadius - dot.radius) * 0.24
            if (Math.abs(targetX - dot.x) > 0.05 ||
                Math.abs(targetY - dot.y) > 0.05 ||
                Math.abs(targetRadius - dot.radius) > 0.05) {
                dotsMoving = true
            }

            dotContext.beginPath()
            dotContext.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2)
            dotContext.fill()
        })

        if (dotsMoving) {
            animationFrame = window.requestAnimationFrame(drawDots)
        }
    }

    const rebuildDotMatrix = () => {
        const bounds = dotMatrixName.getBoundingClientRect()
        const fontStyle = getComputedStyle(dotMatrixName)
        canvasWidth = bounds.width
        canvasHeight = bounds.height
        pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
        dotCanvas.width = Math.ceil(canvasWidth * pixelRatio)
        dotCanvas.height = Math.ceil(canvasHeight * pixelRatio)
        dotContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
        dotContext.font = `${fontStyle.fontWeight} ${fontStyle.fontSize} ${fontStyle.fontFamily}`
        dotContext.textAlign = 'center'
        dotContext.textBaseline = 'middle'
        dotContext.fillStyle = '#fff'
        dotContext.fillText(dotText, canvasWidth / 2, canvasHeight / 2)

        const textPixels = dotContext.getImageData(0, 0, dotCanvas.width, dotCanvas.height).data
        dotContext.clearRect(0, 0, canvasWidth, canvasHeight)
        dots.length = 0

        for (let y = gridSpacing / 2; y < canvasHeight; y += gridSpacing) {
            for (let x = gridSpacing / 2; x < canvasWidth; x += gridSpacing) {
                const pixelX = Math.floor(x * pixelRatio)
                const pixelY = Math.floor(y * pixelRatio)
                const alphaIndex = (pixelY * dotCanvas.width + pixelX) * 4 + 3

                if (textPixels[alphaIndex] > 80) {
                    dots.push({
                        baseX: x,
                        baseY: y,
                        x,
                        y,
                        baseRadius: 1.05,
                        radius: 1.05
                    })
                }
            }
        }

        drawDots()
    }

    dotMatrixName.addEventListener('pointermove', event => {
        if (reduceMotion) return

        const bounds = dotMatrixName.getBoundingClientRect()
        pointer = {
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top
        }

        if (!animationFrame) {
            animationFrame = window.requestAnimationFrame(drawDots)
        }
    })

    dotMatrixName.addEventListener('pointerleave', () => {
        pointer = null
        if (!animationFrame) {
            animationFrame = window.requestAnimationFrame(drawDots)
        }
    })

    window.addEventListener('resize', rebuildDotMatrix)
    rebuildDotMatrix()
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(rebuildDotMatrix)
    }
})

/*==================== SCROLL SECTIONS ACTIVE LINK ====================*/
const sections = document.querySelectorAll('section[id]')

const scrollActive = () =>{
    const scrollDown = window.scrollY

  sections.forEach(current =>{
        const sectionHeight = current.offsetHeight,
              sectionTop = current.offsetTop - 58,
              sectionId = current.getAttribute('id'),
              sectionsClass = document.querySelector('.nav__menu a[href*=' + sectionId + ']')
        
        if(scrollDown > sectionTop && scrollDown <= sectionTop + sectionHeight){
            sectionsClass.classList.add('active-link')
        }else{
            sectionsClass.classList.remove('active-link')
        }                                                    
    })
}
window.addEventListener('scroll', scrollActive)

/*===== SCROLL REVEAL ANIMATION =====*/
const sr = ScrollReveal({
    origin: 'top',
    distance: '60px',
    duration: 2000,
    delay: 200,
//     reset: true
});

sr.reveal('.home__data, .about__img, .skills__subtitle, .skills__text',{}); 
sr.reveal('.home__img, .about__subtitle, .about__text, .skills__img',{delay: 400}); 
sr.reveal('.home__social-icon',{ interval: 200}); 
sr.reveal('.skills__data, .work__img, .contact__input',{interval: 200}); 

/*==================== EMAILJS SETUP ====================*/
// Initialize EmailJS with your Public Key
emailjs.init("sFyFSTK4Zsft4VhL1");

// Handle contact form submission
const contactForm = document.getElementById('contact-form');
const contactMessage = document.getElementById('contact-message');

if(contactForm) {
    contactForm.addEventListener('submit', function(event) {
        event.preventDefault();
        
        // Get form data
        const formData = {
            from_name: this.name.value,
            from_email: this.email.value,
            message: this.message.value
        };
        
        // Send email using EmailJS (use the template shown in your dashboard)
        emailjs.send("service_g472v4t", "__ejs-test-mail-service__", formData)
            .then(function(response) {
                console.log('EmailJS response:', response);
                contactMessage.style.display = 'block';
                contactMessage.style.color = 'green';
                contactMessage.textContent = '✓ Message sent successfully! I will get back to you soon.';
                contactForm.reset();
                
                // Hide message after 5 seconds
                setTimeout(() => {
                    contactMessage.style.display = 'none';
                }, 5000);
            })
            .catch(function(error) {
                console.error('EmailJS error:', error);
                contactMessage.style.display = 'block';
                contactMessage.style.color = 'red';
                // Show more details to help debugging
                const errMsg = (error && error.text) ? error.text : (error && error.message) ? error.message : 'Failed to send message. Check console for details.';
                contactMessage.textContent = `✗ ${errMsg}`;
            });
    });
} 
