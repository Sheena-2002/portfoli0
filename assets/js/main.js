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

/*===== INDEX PAGE CURSOR PARTICLE SPHERE =====*/
const cursorParticles = document.querySelector('.cursor-particles')

if (cursorParticles) {
    const context = cursorParticles.getContext('2d')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const colors = ['#4285f4', '#34a853', '#fbbc04', '#ff6d01', '#ea4335', '#a142f4']
    const ringParticleCount = 5200
    const particles = Array.from({ length: 8000 }, (_, index) => {
        const isRing = index < ringParticleCount
        const angle = index * 2.399963229728653
        const radial = isRing
            ? 0.88 + Math.random() * 0.08
            : Math.sqrt(Math.random()) * 0.82
        const x = Math.cos(angle) * radial
        const y = Math.sin(angle) * radial
        const z = (index % 2 === 0 ? 1 : -1) * Math.sqrt(1 - radial * radial)
        const colorPosition = (Math.atan2(y, x) + Math.PI) / (Math.PI * 2)

        return {
            x,
            y,
            z,
            isRing,
            radius: (isRing ? 1 : 0.75) + Math.random() * 0.85,
            phase: Math.sin(angle * 0.4) * 0.3,
            color: colors[Math.floor(colorPosition * colors.length)]
        }
    })
    let animationFrame = 0
    let pixelRatio = 1
    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 2
    let centerX = targetX
    let centerY = targetY
    let targetOpacity = 0
    let opacity = 0
    let hasPointer = false
    let pointerEnergy = 0
    let cursorDirectionX = 0
    let cursorDirectionY = 0
    let lastPointerX = null
    let lastPointerY = null
    let lastFrameTime = 0

    const resizeCanvas = () => {
        pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
        cursorParticles.width = Math.ceil(window.innerWidth * pixelRatio)
        cursorParticles.height = Math.ceil(window.innerHeight * pixelRatio)
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    }

    const clearSphere = () => {
        targetOpacity = 0
        opacity = 0
        hasPointer = false
        pointerEnergy = 0
        cursorDirectionX = 0
        cursorDirectionY = 0
        lastPointerX = null
        lastPointerY = null
        lastFrameTime = 0
        context.clearRect(0, 0, window.innerWidth, window.innerHeight)
        if (animationFrame) {
            window.cancelAnimationFrame(animationFrame)
            animationFrame = 0
        }
    }

    const updatePreferences = () => {
        if (!finePointer.matches || reducedMotion.matches) {
            clearSphere()
        }
    }

    const drawSphere = timestamp => {
        animationFrame = 0
        const frameScale = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 16.67, 2) : 1
        lastFrameTime = timestamp
        pointerEnergy *= Math.pow(0.982, frameScale)
        context.clearRect(0, 0, window.innerWidth, window.innerHeight)
        const pointerFollow = 1 - Math.pow(0.96, frameScale)
        const opacityFollow = 1 - Math.pow(0.94, frameScale)
        centerX += (targetX - centerX) * pointerFollow
        centerY += (targetY - centerY) * pointerFollow
        opacity += (targetOpacity - opacity) * opacityFollow

        const sphereRadius = Math.min(Math.max(window.innerWidth, window.innerHeight) * 0.56, 560)
        const pulse = 1 + Math.sin(timestamp * 0.0012) * 0.025
        const floatX = Math.sin(timestamp * 0.00052) * 18
        const floatY = Math.cos(timestamp * 0.00043) * 24

        for (let index = 0; index < particles.length; index++) {
            const particle = particles[index]
            const radialDistance = Math.hypot(particle.x, particle.y)
            const wavePhase = timestamp * 0.0045 - radialDistance * 18 + particle.phase
            const wave = Math.sin(wavePhase)
            const directionPosition = particle.x * cursorDirectionX + particle.y * cursorDirectionY
            const crossPosition = particle.x * cursorDirectionY - particle.y * cursorDirectionX
            const directionalPhase = wavePhase + directionPosition * 8
            const ringMotion = particle.isRing ? 0.4 : 1
            const backAndForth = Math.sin(directionalPhase) * (6 + pointerEnergy * 42) * ringMotion
            const sideSway = Math.cos(wavePhase * 0.8 + crossPosition * 6) *
                pointerEnergy * 16 * ringMotion
            const swell = wave * (particle.isRing ? 4 + pointerEnergy * 16 : 8 + pointerEnergy * 34)
            const depth = Math.max(-1, Math.min(1, particle.z + wave * 0.12))
            const depthScale = 0.78 + (depth + 1) * 0.18
            const radius = sphereRadius * pulse * depthScale + swell
            const breathing = Math.sin(wavePhase + timestamp * 0.0015)
            const sizePulse = 1 + breathing * (0.16 + pointerEnergy * 0.42)
            const x = centerX + floatX + particle.x * radius +
                cursorDirectionX * backAndForth - cursorDirectionY * sideSway
            const y = centerY + floatY + particle.y * radius +
                cursorDirectionY * backAndForth + cursorDirectionX * sideSway +
                wave * pointerEnergy * 12

            context.globalAlpha = opacity * (0.32 + (depth + 1) * 0.32) *
                (particle.isRing ? 1 : 0.72)
            context.fillStyle = particle.color
            context.beginPath()
            context.arc(x, y, particle.radius * depthScale * sizePulse, 0, Math.PI * 2)
            context.fill()
        }

        context.globalAlpha = 1
        if (targetOpacity > 0 || opacity > 0.01) {
            animationFrame = window.requestAnimationFrame(drawSphere)
        } else {
            lastFrameTime = 0
        }
    }

    const startAnimation = () => {
        if (!animationFrame) {
            animationFrame = window.requestAnimationFrame(drawSphere)
        }
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    if (finePointer.addEventListener) {
        finePointer.addEventListener('change', updatePreferences)
        reducedMotion.addEventListener('change', updatePreferences)
    } else {
        finePointer.addListener(updatePreferences)
        reducedMotion.addListener(updatePreferences)
    }

    window.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch' || !finePointer.matches || reducedMotion.matches) {
            if (event.pointerType === 'touch') {
                clearSphere()
            }
            updatePreferences()
            return
        }

        if (!hasPointer) {
            centerX = event.clientX
            centerY = event.clientY
            hasPointer = true
        }

        targetX = event.clientX
        targetY = event.clientY
        targetOpacity = 1
        if (lastPointerX !== null && lastPointerY !== null) {
            const movementX = event.clientX - lastPointerX
            const movementY = event.clientY - lastPointerY
            const movement = Math.hypot(movementX, movementY)
            if (movement > 0) {
                cursorDirectionX += (movementX / movement - cursorDirectionX) * 0.2
                cursorDirectionY += (movementY / movement - cursorDirectionY) * 0.2
                pointerEnergy = Math.min(1, pointerEnergy + Math.min(movement / 100, 0.18))
            }
        }
        lastPointerX = event.clientX
        lastPointerY = event.clientY
        startAnimation()
    })

    document.addEventListener('pointerout', event => {
        if (!event.relatedTarget) {
            targetOpacity = 0
            startAnimation()
        }
    })
    window.addEventListener('blur', clearSphere)
}

/*===== DAILY PAGE VIEWS =====*/
const dailyViews = document.getElementById('daily-views')
const dailyViewCount = document.getElementById('daily-view-count')
const dailyViewsEndpoint = document.body.dataset.dailyViewsEndpoint

if (dailyViews && dailyViewCount && dailyViewsEndpoint) {
    fetch(dailyViewsEndpoint, { method: 'POST', cache: 'no-store' })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Daily view counter returned HTTP ${response.status}`)
            }
            return response.json()
        })
        .then(result => {
            if (!Number.isSafeInteger(result.views) || result.views < 0) {
                throw new Error('Daily view counter returned an invalid count')
            }
            dailyViewCount.textContent = result.views.toLocaleString()
        })
        .catch(error => {
            console.error('Unable to load daily page views:', error)
            dailyViewCount.textContent = 'Unavailable'
        })
}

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
