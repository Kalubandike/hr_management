import React from "react";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { InputNumber } from "primereact/inputnumber";
import { Card } from "primereact/card";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { useParams, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import {
  useEmploye,
  useEmployes,
  useServices,
  usePostes,
} from "@/hooks/useUserApp";
import { employeSchema } from "@/schemas/userAppSchemas";
import {
  SEXE_OPTIONS,
  STATUT_MATRIMONIAL_OPTIONS,
  STATUT_EMPLOI_OPTIONS,
} from "@/types/user_app";
import { formatDateRequest } from "@/lib/dates";

const EmployeeFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isEdit = Boolean(id);

  // Data hooks
  const { data: employeData } = useEmploye(Number(id));
  const { createEmploye, updateEmploye, isCreating, isUpdating } =
    useEmployes();
  const { services } = useServices();
  const { postes } = usePostes();

  const employe = employeData;

  // Options for dropdowns
  const serviceOptions = services.map((service) => ({
    label: service.titre,
    value: service.id,
  }));

  const posteOptions = postes.map((poste) => ({
    label: `${poste.titre} (${poste.service?.titre || ""})`,
    value: poste.id,
  }));

  // Get employees for responsable dropdown (excluding current employee if editing)
  const { employes: allEmployees } = useEmployes();
  const responsableOptions = [
    { label: t("employee.no_manager"), value: null },
    ...allEmployees
      .filter((emp) => !isEdit || emp.id !== Number(id))
      .map((emp) => ({
        label: `${emp.nom} ${emp.prenom} - ${emp.poste?.group?.name || ""}`,
        value: emp.id,
      })),
  ];

  const handleSubmit = async (values: any) => {
    try {
      // Convert dates to proper format
      const formattedValues = {
        ...values,
        date_naissance: values.date_naissance
          ? formatDateRequest(values.date_naissance)
          : null,
        date_embauche: values.date_embauche
          ? formatDateRequest(values.date_embauche)
          : null,
      };

      if (isEdit) {
        updateEmploye({ id: Number(id), data: formattedValues });
      } else {
        createEmploye(formattedValues);
      }

      navigate("/hr/employees");
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
    }
  };

  const initialValues = {
    prenom: employe?.prenom || "",
    nom: employe?.nom || "",
    postnom: employe?.postnom || "",
    date_naissance: employe?.date_naissance
      ? new Date(employe.date_naissance)
      : null,
    sexe: employe?.sexe || "",
    statut_matrimonial: employe?.statut_matrimonial || "",
    nationalite: employe?.nationalite || "",
    email_personnel: employe?.email_personnel || "",
    email_professionnel: employe?.email_professionnel || "",
    telephone_personnel: employe?.telephone_personnel || "",
    telephone_professionnel: employe?.telephone_professionnel || "",
    adresse_ligne1: employe?.adresse_ligne1 || "",
    adresse_ligne2: employe?.adresse_ligne2 || "",
    ville: employe?.ville || "",
    province: employe?.province || "",
    code_postal: employe?.code_postal || "",
    pays: employe?.pays || "",
    matricule: employe?.matricule || "",
    poste_id: employe?.poste_id || null,
    responsable_id: employe?.responsable_id || null,
    date_embauche: employe?.date_embauche
      ? new Date(employe.date_embauche)
      : null,
    statut_emploi: employe?.statut_emploi || "ACTIVE",
    nombre_enfants: employe?.nombre_enfants || 0,
    nom_conjoint: employe?.nom_conjoint || "",
    biographie: employe?.biographie || "",
    nom_contact_urgence: employe?.nom_contact_urgence || "",
    lien_contact_urgence: employe?.lien_contact_urgence || "",
    telephone_contact_urgence: employe?.telephone_contact_urgence || "",
    banque: employe?.banque || "",
    numero_compte: employe?.numero_compte || "",
    niveau_etude: employe?.niveau_etude || "",
    numero_inss: employe?.numero_inss || "",
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEdit ? t("employee.edit_title") : t("employee.create_title")}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEdit
              ? t("employee.edit_description")
              : t("employee.create_description")}
          </p>
        </div>
        <Button
          label={t("employee.back_button")}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate("/hr/employees/")}
        />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={employeSchema}
        onSubmit={handleSubmit}
        // enableReinitialize
      >
        {({ isSubmitting, errors, touched, setFieldValue, values }) => (
          <Form>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Informations personnelles */}
              <Card title={t("employee.personal_info")} className="h-fit">
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex flex-col">
                    <label htmlFor="prenom" className="font-medium">
                      {t("employee.fields.first_name")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="prenom"
                      name="prenom"
                      className={
                        errors.prenom && touched.prenom ? "p-invalid" : ""
                      }
                      placeholder={t(
                        "employee.enter_first_name",
                        "Entrez le prénom",
                      )}
                    />
                    <ErrorMessage
                      name="prenom"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="nom" className="font-medium">
                      {t("employee.fields.last_name")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="nom"
                      name="nom"
                      className={errors.nom && touched.nom ? "p-invalid" : ""}
                      placeholder={t(
                        "employee.enter_last_name",
                        "Entrez le nom",
                      )}
                    />
                    <ErrorMessage
                      name="nom"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="postnom" className="font-medium">
                      {t("employee.fields.middle_name")}
                    </label>
                    <Field
                      as={InputText}
                      id="postnom"
                      name="postnom"
                      placeholder={t(
                        "employee.enter_middle_name",
                        "Entrez le postnom",
                      )}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="date_naissance" className="font-medium">
                      {t("employee.fields.birth_date")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Calendar
                      id="date_naissance"
                      name="date_naissance"
                      value={values.date_naissance}
                      onChange={(e) => setFieldValue("date_naissance", e.value)}
                      dateFormat="dd/mm/yy"
                      showIcon
                      className={
                        errors.date_naissance && touched.date_naissance
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t(
                        "employee.select_birth_date",
                        "Sélectionnez la date",
                      )}
                    />
                    <ErrorMessage
                      name="date_naissance"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="sexe" className="font-medium">
                      {t("employee.fields.gender")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Dropdown
                      id="sexe"
                      name="sexe"
                      value={values.sexe}
                      options={SEXE_OPTIONS}
                      onChange={(e) => setFieldValue("sexe", e.value)}
                      placeholder={t(
                        "employee.select_gender",
                        "Sélectionnez le sexe",
                      )}
                      className={errors.sexe && touched.sexe ? "p-invalid" : ""}
                    />
                    <ErrorMessage
                      name="sexe"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="statut_matrimonial" className="font-medium">
                      {t("employee.fields.marital_status")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Dropdown
                      id="statut_matrimonial"
                      name="statut_matrimonial"
                      value={values.statut_matrimonial}
                      options={STATUT_MATRIMONIAL_OPTIONS}
                      onChange={(e) =>
                        setFieldValue("statut_matrimonial", e.value)
                      }
                      placeholder={t(
                        "employee.select_marital_status",
                        "Sélectionnez le statut",
                      )}
                      className={
                        errors.statut_matrimonial && touched.statut_matrimonial
                          ? "p-invalid"
                          : ""
                      }
                    />
                    <ErrorMessage
                      name="statut_matrimonial"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="nationalite" className="font-medium">
                      {t("employee.fields.nationality")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="nationalite"
                      name="nationalite"
                      className={
                        errors.nationalite && touched.nationalite
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t(
                        "employee.enter_nationality",
                        "Entrez la nationalité",
                      )}
                    />
                    <ErrorMessage
                      name="nationalite"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="nombre_enfants" className="font-medium">
                      {t("employee.fields.children_count")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <InputNumber
                      id="nombre_enfants"
                      name="nombre_enfants"
                      value={values.nombre_enfants}
                      onValueChange={(e) =>
                        setFieldValue("nombre_enfants", e.value)
                      }
                      min={0}
                      className={
                        errors.nombre_enfants && touched.nombre_enfants
                          ? "p-invalid"
                          : ""
                      }
                    />
                    <ErrorMessage
                      name="nombre_enfants"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  {values.statut_matrimonial === "M" && (
                    <div className="flex flex-col">
                      <label className="block text-sm font-medium mb-1">
                        {t("employee.spouse_name", "Nom du conjoint")}
                      </label>
                      <Field
                        as={InputText}
                        id="nom_conjoint"
                        name="nom_conjoint"
                        className="w-full"
                        placeholder={t(
                          "employee.enter_spouse_name",
                          "Entrez le nom du conjoint",
                        )}
                      />
                    </div>
                  )}
                </div>
              </Card>

              {/* Informations de contact */}
              <Card title={t("employee.contact_info")} className="h-fit">
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex flex-col">
                    <label htmlFor="email_personnel" className="font-medium">
                      {t("employee.personal_email", "Email personnel")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="email_personnel"
                      name="email_personnel"
                      type="email"
                      className={
                        errors.email_personnel && touched.email_personnel
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t(
                        "employee.enter_personal_email",
                        "Entrez l'email personnel",
                      )}
                    />
                    <ErrorMessage
                      name="email_personnel"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="email_professionnel"
                      className="font-medium"
                    >
                      {t("employee.professional_email", "Email professionnel")}
                    </label>
                    <Field
                      as={InputText}
                      id="email_professionnel"
                      name="email_professionnel"
                      type="email"
                      placeholder={t(
                        "employee.enter_professional_email",
                        "Entrez l'email professionnel",
                      )}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="telephone_personnel"
                      className="font-medium"
                    >
                      {t("employee.personal_phone", "Téléphone personnel")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="telephone_personnel"
                      name="telephone_personnel"
                      className={
                        errors.telephone_personnel &&
                        touched.telephone_personnel
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t(
                        "employee.enter_personal_phone",
                        "Entrez le téléphone personnel",
                      )}
                    />
                    <ErrorMessage
                      name="telephone_personnel"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="telephone_professionnel"
                      className="font-medium"
                    >
                      {t(
                        "employee.professional_phone",
                        "Téléphone professionnel",
                      )}
                    </label>
                    <Field
                      as={InputText}
                      id="telephone_professionnel"
                      name="telephone_professionnel"
                      placeholder={t(
                        "employee.enter_professional_phone",
                        "Entrez le téléphone professionnel",
                      )}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="adresse_ligne1" className="font-medium">
                      {t("employee.address_line1", "Adresse ligne 1")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="adresse_ligne1"
                      name="adresse_ligne1"
                      className={
                        errors.adresse_ligne1 && touched.adresse_ligne1
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t(
                        "employee.enter_address_line1",
                        "Entrez l'adresse",
                      )}
                    />
                    <ErrorMessage
                      name="adresse_ligne1"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="adresse_ligne2" className="font-medium">
                      {t("employee.address_line2", "Adresse ligne 2")}
                    </label>
                    <Field
                      as={InputText}
                      id="adresse_ligne2"
                      name="adresse_ligne2"
                      placeholder={t(
                        "employee.enter_address_line2",
                        "Complément d'adresse",
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="ville" className="font-medium">
                        {t("employee.city", "Ville")}
                      </label>
                      <Field
                        as={InputText}
                        id="ville"
                        name="ville"
                        placeholder={t(
                          "employee.enter_city",
                          "Entrez la ville",
                        )}
                      />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="province" className="font-medium">
                        {t("employee.province", "Province")}
                      </label>
                      <Field
                        as={InputText}
                        id="province"
                        name="province"
                        placeholder={t(
                          "employee.enter_province",
                          "Entrez la province",
                        )}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label htmlFor="code_postal" className="font-medium">
                        {t("employee.postal_code", "Code postal")}
                      </label>
                      <Field
                        as={InputText}
                        id="code_postal"
                        name="code_postal"
                        placeholder={t(
                          "employee.enter_postal_code",
                          "Code postal",
                        )}
                      />
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="pays" className="font-medium">
                        {t("employee.country", "Pays")}
                      </label>
                      <Field
                        as={InputText}
                        id="pays"
                        name="pays"
                        placeholder={t(
                          "employee.enter_country",
                          "Entrez le pays",
                        )}
                      />
                    </div>
                  </div>
                </div>
              </Card>

              {/* Informations professionnelles */}
              <Card title={t("employee.professional_info")} className="h-fit">
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex flex-col">
                    <label htmlFor="matricule" className="font-medium">
                      {t("employee.matricule", "Matricule")}
                    </label>
                    <Field
                      as={InputText}
                      id="matricule"
                      name="matricule"
                      placeholder={t(
                        "employee.enter_matricule",
                        "Entrez le matricule",
                      )}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="poste_id" className="font-medium">
                      {t("employee.position", "Poste")}
                    </label>
                    <Dropdown
                      id="poste_id"
                      name="poste_id"
                      value={values.poste_id}
                      options={posteOptions}
                      onChange={(e) => setFieldValue("poste_id", e.value)}
                      placeholder={t(
                        "employee.select_position",
                        "Sélectionnez un poste",
                      )}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="responsable_id" className="font-medium">
                      {t("employee.supervisor", "Responsable")}
                    </label>
                    <Dropdown
                      id="responsable_id"
                      name="responsable_id"
                      value={values.responsable_id}
                      options={responsableOptions}
                      onChange={(e) => setFieldValue("responsable_id", e.value)}
                      placeholder={t(
                        "employee.select_supervisor",
                        "Sélectionnez un responsable",
                      )}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="date_embauche" className="font-medium">
                      {t("employee.hire_date", "Date d'embauche")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Calendar
                      id="date_embauche"
                      name="date_embauche"
                      value={values.date_embauche}
                      onChange={(e) => setFieldValue("date_embauche", e.value)}
                      dateFormat="dd/mm/yy"
                      showIcon
                      className={
                        errors.date_embauche && touched.date_embauche
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t(
                        "employee.select_hire_date",
                        "Sélectionnez la date",
                      )}
                    />
                    <ErrorMessage
                      name="date_embauche"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="statut_emploi" className="font-medium">
                      Statut d'emploi <span className="text-red-500">*</span>
                    </label>
                    <Dropdown
                      id="statut_emploi"
                      name="statut_emploi"
                      value={values.statut_emploi}
                      options={STATUT_EMPLOI_OPTIONS}
                      onChange={(e) => setFieldValue("statut_emploi", e.value)}
                      placeholder="Sélectionner"
                      className={
                        errors.statut_emploi && touched.statut_emploi
                          ? "p-invalid"
                          : ""
                      }
                    />
                    <ErrorMessage
                      name="statut_emploi"
                      component="small"
                      className="p-error"
                    />
                  </div>
                </div>
              </Card>

              {/* Informations bancaires et administratives */}
              <Card title={t("employee.banking_info")} className="h-fit">
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex flex-col">
                    <label htmlFor="banque" className="font-medium">
                      {t("employee.fields.bank", "Banque")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="banque"
                      name="banque"
                      className={
                        errors.banque && touched.banque ? "p-invalid" : ""
                      }
                      placeholder={t(
                        "employee.enter_bank",
                        "Entrez le nom de la banque",
                      )}
                    />
                    <ErrorMessage
                      name="banque"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="numero_compte" className="font-medium">
                      {t("employee.fields.account_number", "Numéro de compte")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="numero_compte"
                      name="numero_compte"
                      className={
                        errors.numero_compte && touched.numero_compte
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t(
                        "employee.enter_account_number",
                        "Entrez le numéro de compte",
                      )}
                    />
                    <ErrorMessage
                      name="numero_compte"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="numero_inss" className="font-medium">
                      {t("employee.fields.inss_number", "Numéro INSS")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="numero_inss"
                      name="numero_inss"
                      className={
                        errors.numero_inss && touched.numero_inss
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t(
                        "employee.enter_inss_number",
                        "Entrez le numéro INSS",
                      )}
                    />
                    <ErrorMessage
                      name="numero_inss"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="niveau_etude" className="font-medium">
                      {t("employee.fields.education_level", "Niveau d'étude")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="niveau_etude"
                      name="niveau_etude"
                      className={
                        errors.niveau_etude && touched.niveau_etude
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t(
                        "employee.enter_education_level",
                        "Ex: Licence, Master, Doctorat",
                      )}
                    />
                    <ErrorMessage
                      name="niveau_etude"
                      component="small"
                      className="p-error"
                    />
                  </div>
                </div>
              </Card>

              {/* Contact d'Urgence */}
              <Card
                title={t("employee.emergency_contact", "Contact d'Urgence")}
                className="w-full lg:col-span-2"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="flex flex-col">
                    <label
                      htmlFor="nom_contact_urgence"
                      className="font-medium"
                    >
                      {t("employee.emergency_contact_name", "Nom du contact")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="nom_contact_urgence"
                      name="nom_contact_urgence"
                      className={
                        errors.nom_contact_urgence &&
                        touched.nom_contact_urgence
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t("employee.enter_emergency_contact_name", "Nom du contact d'urgence")}
                    />
                    <ErrorMessage
                      name="nom_contact_urgence"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="lien_contact_urgence"
                      className="font-medium"
                    >
                      {t(
                        "employee.emergency_contact_relationship",
                        "Lien de parenté",
                      )}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="lien_contact_urgence"
                      name="lien_contact_urgence"
                      placeholder={t("employee.enter_emergency_contact_relationship", "Ex: Époux, Parent, Ami")}
                      className={
                        errors.lien_contact_urgence &&
                        touched.lien_contact_urgence
                          ? "p-invalid"
                          : ""
                      }
                    />
                    <ErrorMessage
                      name="lien_contact_urgence"
                      component="small"
                      className="p-error"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label
                      htmlFor="telephone_contact_urgence"
                      className="font-medium"
                    >
                      {t(
                        "employee.emergency_contact_phone",
                        "Téléphone du contact",
                      )}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Field
                      as={InputText}
                      id="telephone_contact_urgence"
                      name="telephone_contact_urgence"
                      className={
                        errors.telephone_contact_urgence &&
                        touched.telephone_contact_urgence
                          ? "p-invalid"
                          : ""
                      }
                      placeholder={t("employee.enter_emergency_contact_phone", "Téléphone d'urgence")}
                    />
                    <ErrorMessage
                      name="telephone_contact_urgence"
                      component="small"
                      className="p-error"
                    />
                  </div>
                </div>
              </Card>

              {/* Biographie */}
              <Card
                title={t("employee.biography", "Biographie")}
                className="w-full lg:col-span-2"
              >
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t("employee.biography_description", "Description")}
                  </label>
                  <Field
                    as={InputTextarea}
                    id="biographie"
                    name="biographie"
                    className="w-full"
            rows={4}
            placeholder={t("employee.enter_biography", "Entrez une description de l'employé...")}
                  />
                </div>
              </Card>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border">
              <Button
                type="button"
                label={t("employee.cancel_button")}
                severity="secondary"
                onClick={() => navigate("/hr/employees")}
                disabled={isSubmitting || isCreating || isUpdating}
              />
              <Button
                type="submit"
                label={
                  isEdit
                    ? t("employee.save_button")
                    : t("employee.create_button")
                }
                loading={isSubmitting || isCreating || isUpdating}
              />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default EmployeeFormPage;
