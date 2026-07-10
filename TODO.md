# TODO - Pizza App Backend/Frontend Audit & Repair

- [x] Add request logging + global error handler + robust CORS in `backend/src/app.js`
- [x] Fix Mongoose `pre('save')` password hashing hook (removed incorrect `next` usage) in `backend/src/models/User.js`
- [x] Fix registration to use `new User()+save()` instead of `User.create()` in `backend/src/controllers/authController.js`
- [x] Improve Nodemailer env-var error reporting in `backend/src/utils/sendEmail.js`
- [x] Add dev-mode option `ALLOW_REGISTER_WITHOUT_EMAIL=true` to allow registration when SMTP fails
- [ ] Seed test admin user if none exists
- [ ] Verify/repair login + token flow end-to-end
- [ ] Fix Axios/front-end error display consistency
- [ ] Verify Razorpay configuration + payment flow
- [ ] Verify Socket.IO auth + order tracking flow
- [ ] Fix any remaining compilation/runtime errors across repo
- [ ] Full recursive scan: blocked until search tool is available (ripgrep missing)

