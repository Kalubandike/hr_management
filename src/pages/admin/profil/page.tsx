import { useRef, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axiosInstance from "@/helpers/axiosInstance";
import { TabView, TabPanel } from "primereact/tabview";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { useDispatch, useSelector } from "react-redux";
import { userSelector } from "@/store/selectors/userSelector";
import { setToastAction } from "@/store/actions/appActions";
import { useLogout } from "@/helpers/useLogout";
import { Image } from "primereact/image";
import { Avatar } from "primereact/avatar";
import { Chip } from "primereact/chip";
import LoadingIndicator from "@/common/Loading";
import { FileUpload } from "primereact/fileupload";
import { setUserAction } from "@/store/actions/userActions";
import { useTranslation } from "react-i18next";

const PhotoCell: React.FC<{
  src?: string | null;
  nom?: string;
  prenom?: string;
  className?: string;
  userId?: string | number;
}> = ({ src, nom, prenom, className, userId }) => {
  const imageRef = useRef<Image>(null);
  const fileUploadRef = useRef(null);
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const [uploading, setUploading] = useState(false);

  const getInitial = () => {
    if (nom) return nom.charAt(0).toUpperCase();
    if (prenom) return prenom.charAt(0).toUpperCase();
    return "?";
  };

  const handleFileSelect = async (e: any, setFieldValue: any) => {
    if (e.files && e.files.length > 0 && userId) {
      setUploading(true);
      try {
        const file = e.files[0];
        const res = await axiosInstance.patch(`/admin_user/${userId}/`,
          { photo: file },
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        localStorage.setItem("auth_user", JSON.stringify(res.data));
        dispatch(setUserAction(res.data));

        dispatch(
          setToastAction({
            severity: "success",
            summary: t("success"),
            detail: t("update-sucess"),
            life: 3000,
          })
        );
      } catch (error) {
        console.error("Error uploading photo:", error);
        dispatch(
          setToastAction({
            severity: "error",
            summary: t("error"),
            detail: t("update-error"),
            life: 3000,
          })
        );
      } finally {
        setUploading(false);
        fileUploadRef.current?.clear();
        setFieldValue("photo", null); // Reset Formik field
      }
    }
  };

  return (
    <div className="relative flex flex-col items-center">
      {!src ? (
        <Avatar
          label={getInitial()}
          size="xlarge"
          shape="circle"
          className={`bg-primary w-52 h-52 text-white font-bold ${
            className || ""
          }`}
        />
      ) : (
        <>
          <div
            className={`w-36 h-36 overflow-hidden flex justify-center items-center rounded-full cursor-pointer ${
              className || ""
            }`}
            onClick={() => imageRef.current?.show()}
          >
            <Image
              src={src}
              alt="Photo"
              className="object-cover w-full h-full rounded-full"
            />
          </div>
          <Image
            ref={imageRef}
            src={src}
            alt="Photo"
            preview
            downloadable={false}
            style={{ display: "none" }}
          />
        </>
      )}

      {/* Photo upload button */}
      <Formik
        initialValues={{ photo: null }}
        validationSchema={Yup.object({
          photo: Yup.mixed()
            .nullable()
            .test(
              "fileSize",
              "File too large",
              (value) => !value || (value instanceof File && value.size <= 1000000)
            ),
        })}
        onSubmit={() => {}}
      >
        {({
          setFieldValue,
          setFieldTouched,
          validateForm,
          errors,
          touched,
        }) => (
          <div className="mt-3">
            <FileUpload
              ref={fileUploadRef}
              mode="basic"
              name="photo"
              accept="image/*"
              maxFileSize={1000000}
              auto
              customUpload
              uploadHandler={async (e) => {
                const file = e.files[0];
                await setFieldValue("photo", file);
                await setFieldTouched("photo", true, true);
                const validationErrors = await validateForm();

                // Only proceed if there are no validation errors
                if (!validationErrors.photo) {
                  await handleFileSelect(e, setFieldValue);
                }
              }}
              chooseLabel={uploading ? t("change") : t("change")}
              disabled={uploading}
              chooseOptions={{
                icon: uploading ? "pi pi-spin pi-spinner" : "pi pi-camera",
                className: "p-button-rounded p-button-outlined",
              }}
            />
            {!!touched.photo && !!errors.photo && (
              <small className="text-red-500 block mt-1">{String(errors.photo)}</small>
            )}
          </div>
        )}
      </Formik>
    </div>
  );
};

export default function UserProfile() {
  const [activeTab, setActiveTab] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { logout, loading } = useLogout();

  const user = useSelector(userSelector);
  const {t} = useTranslation();
  const dispatch = useDispatch();

  const UserInfoSchema = Yup.object().shape({
    email: Yup.string()
      .email(t("form.required-email-validate"))
      .required(t("form.required-field")),
    nom: Yup.string().required(t("form.required-field")),
    prenom: Yup.string().required(t("form.required-field")),
    telephone: Yup.string().required(t("form.required-field")),
  });

  const PasswordChangeSchema = Yup.object().shape({
    oldPassword: Yup.string().required(t("form.required-field")),
    newPassword: Yup.string().required(t("form.required-field")),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("newPassword")], t("password-match"))
      .required(t("form.required-field")),
  });

  // updating user informations
  const handleUpdateUserInfo = async (values) => {
    setIsSubmitting(true);

    try {
      const payload = {
        id: user?.id,
        log_in: values.email,
        email_pro: values.email,
        nom: values.nom,
        prenom: values.prenom,
        telephone: values.telephone,
      };

      const res = await axiosInstance.patch(`/admin_user/${user?.id}/`, payload);
      localStorage.setItem("auth_user", JSON.stringify(res.data));
      dispatch(setUserAction(res.data));
      dispatch(
        setToastAction({
          severity: "success",
          summary: t("success"),
          detail: t("update-sucess"),
          life: 3000,
        })
      );
    } catch (error) {
      console.error("Erreur complète:", error);
      dispatch(
        setToastAction({
          severity: "error",
          summary: t("error"),
          detail: t("update-error"),
          life: 3000,
        })
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Updating password
  const handlePasswordChange = async (values) => {
    setIsSubmitting(true);

    try {
      await axiosInstance.patch("/change_password_admin", {
        id: user?.id,
        A_PASSWORD: values.oldPassword,
        N_PASSWORD: values.newPassword,
      });

      dispatch(
        setToastAction({
          severity: "success",
          summary: t("success"),
          detail: t("update-sucess"),
          life: 3000,
        })
      );
    } catch (error) {
      console.error("Erreur complète:", error);
      dispatch(
        setToastAction({
          severity: "error",
          summary: t("error"),
          detail: t("update-error"),
          life: 3000,
        })
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* loading when logging out */}
      {loading && <LoadingIndicator />}

      {/* Main Content */}
      <div className="flex-1 container mx-auto py-4 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* User Info Card */}
          <div className="lg:col-span-3">
            <div className="py-6 px-2 bg-background rounded-lg shadow">
              <div className="flex flex-col items-center text-center">
                <PhotoCell
                  src={user?.photo}
                  nom={user?.nom}
                  prenom={user?.prenom}
                  userId={user?.id}
                />
                <h2 className="text-xl font-bold mt-3">
                  {user?.nom} {user?.prenom}
                </h2>
                <p className="text-muted-foreground mt-1 mb-5">{user?.log_in}</p>
                <Chip label={user?.profil_descr} />
              </div>
            </div>
          </div>

          {/* Tabs Section */}
          <div className="lg:col-span-9">
            <TabView
              activeIndex={activeTab}
              onTabChange={(e) => setActiveTab(e.index)}
            >
              {/* User Information Tab */}
              <TabPanel header={t("personal-info")} leftIcon="pi pi-user mr-2">
                <div className="p-4 my-2 bg-background rounded-lg shadow">
                  <Formik
                    initialValues={{
                      email: user?.log_in,
                      nom: user?.nom,
                      prenom: user?.prenom,
                      telephone: user?.telephone,
                    }}
                    validationSchema={UserInfoSchema}
                    onSubmit={handleUpdateUserInfo}
                  >
                    {({ isValid }) => (
                      <Form className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Nom */}
                          <div className="flex flex-col">
                            <label className="mb-2 font-medium" htmlFor="nom">
                              {t("first-name")}
                            </label>
                            <span className="w-full">
                              <Field
                                as={InputText}
                                type="text"
                                name="nom"
                                id="nom"
                                placeholder={t("first-name")}
                                className="w-full"
                              />
                            </span>
                            <ErrorMessage
                              name="nom"
                              component="small"
                              className="text-red-500 mt-1"
                            />
                          </div>

                          {/* Prénom */}
                          <div className="flex flex-col">
                            <label
                              className="mb-2 font-medium"
                              htmlFor="prenom"
                            >
                              {t("last-name")}
                            </label>
                            <span className="w-full">
                              <Field
                                as={InputText}
                                type="text"
                                name="prenom"
                                id="prenom"
                                placeholder={t("last-name")}
                                className="w-full"
                              />
                            </span>
                            <ErrorMessage
                              name="prenom"
                              component="small"
                              className="text-red-500 mt-1"
                            />
                          </div>
                          {/* Email */}
                          <div className="flex flex-col">
                            <label className="mb-2 font-medium" htmlFor="email">
                              {t("email")}
                            </label>
                            <span className="w-full">
                              <Field
                                as={InputText}
                                type="email"
                                name="email"
                                id="email"
                                placeholder={t("email")}
                                className="w-full"
                              />
                            </span>
                            <ErrorMessage
                              name="email"
                              component="small"
                              className="text-red-500 mt-1"
                            />
                          </div>

                          {/* Téléphone */}
                          <div className="flex flex-col">
                            <label
                              className="mb-2 font-medium"
                              htmlFor="telephone"
                            >
                              {t("telephone")}
                            </label>
                            <span className="w-full">
                              <Field
                                as={InputText}
                                type="tel"
                                name="telephone"
                                id="telephone"
                                placeholder={t("telephone")}
                                className="w-full"
                              />
                            </span>
                            <ErrorMessage
                              name="telephone"
                              component="small"
                              className="text-red-500 mt-1"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end mt-6">
                          <Button
                            loading={isSubmitting}
                            type="submit"
                            label={
                              isSubmitting ? `${t("up-date")}...` : t("up-date")
                            }
                            icon="pi pi-save"
                            disabled={isSubmitting || !isValid}
                          />
                        </div>
                      </Form>
                    )}
                  </Formik>
                </div>
              </TabPanel>

              {/* Password Change Tab */}
              <TabPanel
                header={t("Changer_mot_passe")}
                leftIcon="pi pi-lock mr-2"
              >
                <div className="p-4 my-2 bg-background rounded-lg shadow">
                  <Formik
                    initialValues={{
                      oldPassword: "",
                      newPassword: "",
                      confirmPassword: "",
                    }}
                    validationSchema={PasswordChangeSchema}
                    onSubmit={handlePasswordChange}
                  >
                    {({ isValid }) => (
                      <Form className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                          {/* Ancien mot de passe */}
                          <div className="flex flex-col col-span-full">
                            <label
                              className="mb-2 font-medium"
                              htmlFor="oldPassword"
                            >
                              {t("Ancien_mot_passe")}
                            </label>
                            <Field
                              as={Password}
                              name="oldPassword"
                              id="oldPassword"
                              placeholder={t("Ancien_mot_passe")}
                              toggleMask
                              feedback={false}
                              className="w-full"
                            />
                            <ErrorMessage
                              name="oldPassword"
                              component="small"
                              className="text-red-500 mt-1"
                            />
                          </div>

                          <div className="flex flex-col">
                            <label
                              className="mb-2 font-medium"
                              htmlFor="newPassword"
                            >
                              {t("Nouveau_mot_passe")}
                            </label>
                            <Field
                              as={Password}
                              name="newPassword"
                              id="newPassword"
                              placeholder={t("Nouveau_mot_passe")}
                              toggleMask
                              className="w-full"
                            />
                            <ErrorMessage
                              name="newPassword"
                              component="small"
                              className="text-red-500 mt-1"
                            />
                          </div>

                          <div className="flex flex-col">
                            <label
                              className="mb-2 font-medium"
                              htmlFor="confirmPassword"
                            >
                              {t("Confirmer_nouveau_passe")}
                            </label>
                            <Field
                              as={Password}
                              name="confirmPassword"
                              id="confirmPassword"
                              placeholder={t("Confirmer_nouveau_passe")}
                              toggleMask
                              feedback={false}
                              className="w-full"
                            />
                            <ErrorMessage
                              name="confirmPassword"
                              component="small"
                              className="text-red-500 mt-1"
                            />
                          </div>

                          <div className="flex justify-start">
                            <Button
                              loading={isSubmitting}
                              type="submit"
                              label={
                                isSubmitting ? `${t("change")}...` : t("change")
                              }
                              icon="pi pi-check-square"
                              disabled={isSubmitting || !isValid}
                            />
                          </div>
                        </div>
                      </Form>
                    )}
                  </Formik>
                </div>
              </TabPanel>
            </TabView>
          </div>
        </div>
      </div>
    </div>
  );
}
