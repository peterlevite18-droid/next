(function () {
	const mobileMenu = document.getElementById('mobile_menu');
	const navbarMenu = document.querySelector('.navbar_menu');

	if (!mobileMenu || !navbarMenu) return;

	mobileMenu.addEventListener('click', function () {
		const isActive = navbarMenu.classList.toggle('active');
		// also toggle the visual state on the mobile menu button
		mobileMenu.classList.toggle('is-active');
		// update aria-expanded for accessibility
		mobileMenu.setAttribute('aria-expanded', String(isActive));
	});
	// allow Enter/Space to toggle the menu when the control has keyboard focus
	mobileMenu.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
			e.preventDefault();
			mobileMenu.click();
		}
	});
})();
const menulinks = document.querySelector('.navbar_menu')

menu.addEventListener('click', function(){
    menulinks.classList.toggle('active')
}