export const getRoleHome = (req, res) => {
	res.render('shared/role-home', {pageTitle: `${req.user.role} home`});
};
// this is temporal xd
