import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Suspense, useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { setToastAction } from "@/store/actions/appActions";
import { setUserAction } from "@/store/actions/userActions";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import LoadingIndicator from "@/common/Loading";
import { Link, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { AuthService } from "@/services/authService";
import { LoginCredentials } from "@/types/user_app";
import { useBruteForceProtection } from "@/hooks/useSecurity";
import ThemeSwitch from "@/components/ThemeSwitch";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [currentEmail, setCurrentEmail] = useState("");

  // Use brute force protection hook
  const { isLocked, remainingTime, checkLockout } = useBruteForceProtection(currentEmail);

  // Format remaining time for display
  const formatRemainingTime = (timeMs: number): string => {
    const minutes = Math.ceil(timeMs / (60 * 1000));
    return minutes > 1 ? `${minutes} minutes` : "1 minute";
  };

  // Update lockout status when email changes
  useEffect(() => {
    if (currentEmail) {
      checkLockout(currentEmail);
    }
  }, [currentEmail, checkLockout]);

  const LoginSchema = Yup.object().shape({
    email: Yup.string()
      .email(t("form.required-email-validate"))
      .required(t("form.required-field")),
    password: Yup.string().required(t("form.required-field")),
  });

  const handleLogin = async (values: LoginCredentials) => {
    try {
      // Check if email is locked before attempting login
      if (checkLockout(values.email)) {
        const timeRemaining = formatRemainingTime(remainingTime);
        dispatch(
          setToastAction({
            severity: "error",
            summary: t("error"),
            detail: `Account temporarily locked. Try again in ${timeRemaining}.`,
            life: 5000,
          })
        );
        return;
      }

      const from = (location.state as { from?: { pathname: string } })?.from?.pathname || "/";

      // Use the new AuthService for login
      await AuthService.login(values);

      // Get user from decoded token
      const user = AuthService.getCurrentUser();

      if (user) {
        dispatch(setUserAction(user));
        navigate(from, { replace: true });

        dispatch(
          setToastAction({
            severity: "success",
            summary: t("success"),
            detail: "Connexion avec succès",
            life: 3000,
          })
        );
      }
    } catch (error: unknown) {
      console.error("Erreur de connexion:", error);
      const errorMessage = error instanceof Error ? error.message : "Erreur lors de la connexion";
      dispatch(
        setToastAction({
          severity: "error",
          summary: t("error"),
          detail: errorMessage,
          life: 3000,
        })
      );
    }
  };

  return (
    <div className="flex h-screen bg-cover bg-center">
      {/* Left Section */}
      <div className="flex flex-col justify-center gap-4 items-center p-10 w-full md:w-[50%]">
        <div className="flex-1 flex flex-col justify-center gap-4 items-center ">
          <div className="flex flex-col items-center gap-4 p-6  min-w-lg w-full ">
            <div className="text-center">
              <h1 className="text-2xl font-medium mb-2">{t("auth.auth")}</h1>
              <p className="text-muted-foreground text-sm">
                {t("auth.please_login")}
              </p>
            </div>
            <div className="flex-1 flex flex-col justify-center gap-4 items-center w-full">
              {/* Security Warning Message */}
              {isLocked && remainingTime > 0 && (
                <Message
                  severity="error"
                  text={`Account temporarily locked. Try again in ${formatRemainingTime(remainingTime)}.`}
                  className="w-full max-w-sm"
                />
              )}

              <Formik
                initialValues={{ email: "", password: "" }}
                validationSchema={LoginSchema}
                onSubmit={handleLogin}
              >
                {({ isSubmitting, handleChange }) => {
                  return (
                    <Form className="flex flex-col gap-y-3 w-full max-w-sm">
                      {/* Email Field */}
                      <div>
                        <label
                          className="mb-1 font-medium block"
                          htmlFor="email"
                        >
                          {t("email")}
                        </label>

                        <IconField iconPosition="left">
                          <InputIcon className="pi pi-user"> </InputIcon>
                          <Field
                            as={InputText}
                            type="email"
                            name="email"
                            id="email"
                            placeholder={t("email")}
                            className="w-full border rounded-xl border-primary py-2 pl-10 pr-3 text-base placeholder:text-gray-400 focus:outline-none"
                            disabled={isLocked}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              handleChange(e);
                              setCurrentEmail(e.target.value);
                            }}
                          />
                        </IconField>
                        <ErrorMessage
                          name="email"
                          component="p"
                          className="mt-2 text-sm text-destructive"
                        />
                      </div>

                      {/* Password Field */}
                      <div>
                        <label
                          className="mb-1 font-medium block"
                          htmlFor="password"
                        >
                          {t("password")}
                        </label>
                        <IconField iconPosition="left">
                          <InputIcon className="pi pi-lock"> </InputIcon>
                          <Field
                            as={InputText}
                            type="password"
                            name="password"
                            id="password"
                            placeholder={t("password")}
                            className="w-full border rounded-xl border-primary py-2 pl-10 pr-3 text-base placeholder:text-gray-400 focus:outline-none"
                            disabled={isLocked}
                          />
                        </IconField>
                        <ErrorMessage
                          name="password"
                          component="p"
                          className="mt-2 text-sm text-destructive"
                        />
                      </div>

                      {/* Forgot Password Link */}
                      <div className="text-right">
                        <Link
                          to="/auth/forgot-password/"
                          className="text-sm text-primary font-medium hover:font-semibold transition-colors"
                        >
                          {t("login.forgotPassword")}
                        </Link>
                      </div>

                      {/* Submit Button */}
                      <Button
                        loading={isSubmitting}
                        type="submit"
                        label={
                          isSubmitting ? `${t("connexion")}...` : t("seConncter")
                        }
                        disabled={isSubmitting || isLocked}
                        className="w-full font-bold rounded-md bg-[rgb(63,49,40)] p-2 text-white hover:bg-opacity-90 transition"
                      />
                    </Form>
                  );
                }}
              </Formik>
            </div>
          </div>
        </div>
      </div>
      {/* Right Section */}
      <div className="relative md:w-[50%] h-screen bg-cover bg-center hidden md:flex justify-center items-center bg-muted">
        <ThemeSwitch />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingIndicator />}>
      <Login />
    </Suspense>
  );
}