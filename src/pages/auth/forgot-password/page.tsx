import { Suspense, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axiosInstance from "@/helpers/axiosInstance";
import { useDispatch } from "react-redux";
import { setToastAction } from "@/store/actions/appActions";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import LoadingIndicator from "@/common/Loading";
import OTPInput from "./components/OTPInput";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import mbxLogo from "@/assets/images/Mediabox_Logo_Orange_Black.png";

type Step = "email" | "otp" | "password";

interface ForgotPasswordState {
  email: string;
  otp: string;
  resetToken?: string;
}

function ForgotPassword() {
  const navigate = useNavigate();

  const { t } = useTranslation();
  const dispatch = useDispatch();

  const [currentStep, setCurrentStep] = useState<Step>("email");
  const [forgotPasswordState, setForgotPasswordState] =
    useState<ForgotPasswordState>({
      email: "",
      otp: "",
    });

  // Step 1: Email validation schema
  const EmailSchema = Yup.object().shape({
    email: Yup.string()
      .email(t("form.required-email-validate"))
      .required(t("form.required-field")),
  });

  // Step 2: OTP validation schema
  const OTPSchema = Yup.object().shape({
    otp: Yup.string()
      .matches(/^\d{6}$/, t("validation.otp.invalid"))
      .required(t("form.required-field")),
  });

  // Step 3: Password reset validation schema
  const PasswordResetSchema = Yup.object().shape({
    password: Yup.string()
      .min(8, t("validation.password.minLength"))
      .matches(/\d/, t("validation.password.mustContainNumber"))
      .matches(/[A-Za-z]/, t("validation.password.mustContainLetter"))
      .required(t("form.required-field")),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], t("password-match"))
      .required(t("form.required-field")),
  });

  // Handle email submission
  const handleEmailSubmit = async (values: { email: string }) => {
    try {
      const response = await axiosInstance.post(
        "/api/password-reset/request",
        { email: values.email }
      );

      if (response.status === 200) {
        setForgotPasswordState((prev) => ({ ...prev, email: values.email }));
        setCurrentStep("otp");
        dispatch(
          setToastAction({
            severity: "success",
            summary: t("success"),
            detail: t("forgotPassword.messages.otpSent"),
            life: 3000,
          })
        );
      }
    } catch (error) {
      dispatch(
        setToastAction({
          severity: "error",
          summary: t("error"),
          detail:
            error?.response?.data?.detail ||
            error?.response?.data?.email?.[0] ||
            t("forgotPassword.messages.sendError"),
          life: 3000,
        })
      );
    }
  };

  // Handle OTP verification
  const handleOTPSubmit = async (values: { otp: string }) => {
    try {
      const response = await axiosInstance.post(
        "/api/password-reset/verify",
        { email: forgotPasswordState.email, otp: values.otp }
      );

      if (response.status === 200) {
        setForgotPasswordState((prev) => ({
          ...prev,
          otp: values.otp,
          resetToken: response.data.reset_token,
        }));
        setCurrentStep("password");
        dispatch(
          setToastAction({
            severity: "success",
            summary: t("success"),
            detail: t("forgotPassword.messages.otpVerified"),
            life: 3000,
          })
        );
      }
    } catch (error) {
      dispatch(
        setToastAction({
          severity: "error",
          summary: t("error"),
          detail:
            error?.response?.data?.detail ??
            t("forgotPassword.messages.invalidOtp"),
          life: 3000,
        })
      );
    }
  };

  // Handle password reset
  const handlePasswordReset = async (values: {
    password: string;
    confirmPassword: string;
  }) => {
    try {
      const response = await axiosInstance.post("/api/password-reset/reset", {
        email: forgotPasswordState.email,
        otp: forgotPasswordState.otp,
        reset_token: forgotPasswordState.resetToken,
        password: values.password,
      });

      if (response.status === 200) {
        dispatch(
          setToastAction({
            severity: "success",
            summary: t("success"),
            detail: t("forgotPassword.messages.passwordReset"),
            life: 3000,
          })
        );
        navigate("/auth/login/");
      }
    } catch (error) {
      dispatch(
        setToastAction({
          severity: "error",
          summary: t("error"),
          detail:
            error?.response?.data?.detail ||
            error?.response?.data?.password?.[0] ||
            t("forgotPassword.messages.resetError"),
          life: 3000,
        })
      );
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    try {
      await axiosInstance.post("/api/password-reset/resend", {
        email: forgotPasswordState.email,
      });

      dispatch(
        setToastAction({
          severity: "success",
          summary: t("success"),
          detail: t("forgotPassword.messages.otpResent"),
          life: 3000,
        })
      );
    } catch (error) {
      dispatch(
        setToastAction({
          severity: "error",
          summary: t("error"),
          detail:
            error?.response?.data?.detail ??
            t("forgotPassword.messages.resendError"),
          life: 3000,
        })
      );
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case "email":
        return (
          <Formik
            initialValues={{ email: "" }}
            validationSchema={EmailSchema}
            onSubmit={handleEmailSubmit}
          >
            {({ isSubmitting }) => (
              <Form className="flex flex-col gap-y-4 w-full max-w-sm">
                <div>
                  <label className="mb-1 font-semibold block" htmlFor="email">
                    {t("email")}
                  </label>
                  <IconField iconPosition="left">
                    <InputIcon className="pi pi-envelope" />
                    <Field
                      as={InputText}
                      type="email"
                      name="email"
                      id="email"
                      placeholder={t("forgotPassword.emailStep.placeholder")}
                      className="w-full border rounded-xl border-primary py-2 pl-10 pr-3 text-base placeholder:text-gray-400 focus:outline-none"
                    />
                  </IconField>
                  <ErrorMessage
                    name="email"
                    component="p"
                    className="mt-2 text-sm text-destructive"
                  />
                </div>

                <Button
                  loading={isSubmitting}
                  type="submit"
                  label={
                    isSubmitting
                      ? t("forgotPassword.emailStep.submitting")
                      : t("forgotPassword.emailStep.submitButton")
                  }
                  disabled={isSubmitting}
                  className="w-full"
                />
              </Form>
            )}
          </Formik>
        );

      case "otp":
        return (
          <Formik
            initialValues={{ otp: "" }}
            validationSchema={OTPSchema}
            onSubmit={handleOTPSubmit}
          >
            {({ values, setFieldValue, errors, touched, isSubmitting }) => (
              <Form className="flex flex-col gap-y-4 w-full max-w-sm">
                <div>
                  <label
                    className="mb-1 font-semibold block text-center"
                    htmlFor="otp"
                  >
                    Code OTP (6 chiffres)
                  </label>
                  {/* <IconField iconPosition="left">
                    <InputIcon className="pi pi-key" />
                    <Field
                      as={InputText}
                      type="text"
                      name="otp"
                      id="otp"
                      placeholder={t("forgotPassword.otpStep.placeholder")}
                      maxLength={6}
                      className="w-full border rounded-xl border-primary py-2 pl-10 pr-3 text-base placeholder:text-gray-400 focus:outline-none text-center tracking-widest"
                    />
                  </IconField> */}
                  <div className="mb-2">
                    <OTPInput
                      value={values.otp}
                      onChange={(otpValue) => setFieldValue("otp", otpValue)}
                      length={6}
                      error={!!(errors.otp && touched.otp)}
                      onComplete={(completedOtp) => {
                        // Auto-submit when OTP is complete
                        // setFieldValue('otp', completedOtp);
                      }}
                    />
                  </div>
                  <ErrorMessage
                    name="otp"
                    component="p"
                    className="mt-2 text-sm text-destructive text-center"
                  />
                  <p className="mt-2 text-sm text-muted-foreground text-center">
                    {t("forgotPassword.otpStep.sentTo")}{" "}
                    {forgotPasswordState.email}
                  </p>
                </div>

                <Button
                  loading={isSubmitting}
                  type="submit"
                  label={
                    isSubmitting
                      ? t("forgotPassword.otpStep.submitting")
                      : t("forgotPassword.otpStep.submitButton")
                  }
                  disabled={isSubmitting}
                  className="w-full"
                />

                <Button
                  type="button"
                  onClick={handleResendOTP}
                  label={t("forgotPassword.otpStep.resendButton")}
                  className="w-full"
                />
              </Form>
            )}
          </Formik>
        );

      case "password":
        return (
          <Formik
            initialValues={{ password: "", confirmPassword: "" }}
            validationSchema={PasswordResetSchema}
            onSubmit={handlePasswordReset}
          >
            {({ isSubmitting }) => (
              <Form className="flex flex-col gap-y-4 w-full max-w-sm">
                <div>
                  <label
                    className="mb-1 font-semibold block"
                    htmlFor="password"
                  >
                    {t("auth.newPassword")}
                  </label>
                  <IconField iconPosition="left">
                    <InputIcon className="pi pi-lock" />
                    <Field
                      as={InputText}
                      type="password"
                      name="password"
                      id="password"
                      placeholder={t(
                        "forgotPassword.passwordStep.newPasswordPlaceholder"
                      )}
                      className="w-full border rounded-xl border-primary py-2 pl-10 pr-3 text-base placeholder:text-gray-400 focus:outline-none"
                    />
                  </IconField>
                  <ErrorMessage
                    name="password"
                    component="p"
                    className="mt-2 text-sm text-destructive"
                  />
                </div>

                <div>
                  <label
                    className="mb-1 font-semibold block"
                    htmlFor="confirmPassword"
                  >
                    {t("auth.confirmPassword")}
                  </label>
                  <IconField iconPosition="left">
                    <InputIcon className="pi pi-lock" />
                    <Field
                      as={InputText}
                      type="password"
                      name="confirmPassword"
                      id="confirmPassword"
                      placeholder={t(
                        "forgotPassword.passwordStep.confirmPasswordPlaceholder"
                      )}
                      className="w-full border rounded-xl border-primary py-2 pl-10 pr-3 text-base placeholder:text-gray-400 focus:outline-none"
                    />
                  </IconField>
                  <ErrorMessage
                    name="confirmPassword"
                    component="p"
                    className="mt-2 text-sm text-destructive"
                  />
                </div>

                <Button
                  loading={isSubmitting}
                  type="submit"
                  label={
                    isSubmitting
                      ? t("forgotPassword.passwordStep.submitting")
                      : t("forgotPassword.passwordStep.submitButton")
                  }
                  disabled={isSubmitting}
                  className="w-full"
                />
              </Form>
            )}
          </Formik>
        );

      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case "email":
        return t("forgotPassword.emailStep.title");
      case "otp":
        return t("forgotPassword.otpStep.title");
      case "password":
        return t("forgotPassword.passwordStep.title");
      default:
        return "";
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case "email":
        return t("forgotPassword.emailStep.description");
      case "otp":
        return t("forgotPassword.otpStep.description");
      case "password":
        return t("forgotPassword.passwordStep.description");
      default:
        return "";
    }
  };

  return (
    <div
      className="flex h-screen bg-cover bg-center"
    >
      {/* Left Section */}
            <div
        className="relative md:w-[50%] h-screen bg-cover bg-center hidden md:flex justify-center items-center bg-muted"
        // style={{ backgroundImage: 'url("/images/imageFond.jpg")' }}
      >
        {/* <div className="absolute inset-0 bg-green-900/70"></div> */}

        {/* <div className="relative z-10 p-10">
          <img
            src="/images/ECOSYSTEME2.png"
            alt="Bannière"
            width="100%"
            height="100%"
            className="mx-auto"
          />
        </div> */}
      </div>

      {/* Right Section */}
      <div className="flex flex-col justify-center gap-4 items-center w-[100%] md:w-[50%]">
        <div className="flex-1 flex flex-col justify-center gap-4 items-center ">
          <div className="flex flex-col items-center gap-4 p-6 min-w-lg w-full">
            <div className="text-center">
              <h1 className="text-2xl font-medium mb-2">{getStepTitle()}</h1>
              <p className="text-muted-foreground text-sm">{getStepDescription()}</p>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full ${currentStep === "email" ? "bg-primary" : "bg-gray-300"
                  }`}
              />
              <div
                className={`w-8 h-1 ${currentStep === "otp" || currentStep === "password"
                    ? "bg-primary"
                    : "bg-gray-300"
                  }`}
              />
              <div
                className={`w-3 h-3 rounded-full ${currentStep === "otp" ? "bg-primary" : "bg-gray-300"
                  }`}
              />
              <div
                className={`w-8 h-1 ${currentStep === "password" ? "bg-primary" : "bg-gray-300"
                  }`}
              />
              <div
                className={`w-3 h-3 rounded-full ${currentStep === "password" ? "bg-primary" : "bg-gray-300"
                  }`}
              />
            </div>

            {renderStepContent()}

            {/* Back to Login Link */}
            <div className="mt-4">
              <Link
                to="/auth/login/"
                className="text-sm text-primary font-medium hover:font-semibold transition-colors flex items-center gap-2"
              >
                <i className="pi pi-arrow-left" />
                {t("forgotPassword.backToLogin")}
              </Link>
            </div>
          </div>
        </div>

        {/* <div className="flex items-center gap-3 mt-auto">
          <span className="text-muted-foreground/90">Développé par</span>
          <a
            href="https://mediabox.bi"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2"
          >
            <img
              src={mbxLogo}
              alt="Mediabox"
              className="h-8 w-auto hover:opacity-80 transition-opacity"
            />
            <span className="font-bold text-gray-800 italic">Mediabox</span>
          </a>
        </div> */}
      </div>

    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<LoadingIndicator />}>
      <ForgotPassword />
    </Suspense>
  );
}
