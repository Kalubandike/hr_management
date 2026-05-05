import React from "react";
import { useTranslation } from "react-i18next";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { useUserApp } from "@/hooks/useUserApp";
import { CompleteEmployeeCreationData } from "@/schemas/multiStepEmployeeValidation";
import {
  SEXE_OPTIONS,
  STATUT_MATRIMONIAL_OPTIONS,
  STATUT_EMPLOI_OPTIONS,
} from "@/types/user_app";

interface EmployeeInfoStepProps {
  values: CompleteEmployeeCreationData["employee"];
  setFieldValue: (field: string, value: unknown) => void;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onNext: () => void;
  onBack: () => void;
}

/** Renders a red error message from the errors prop directly. */
const FieldError = ({ error }: { error?: string }) =>
  error ? <small className="p-error block mt-1">{error}</small> : null;

const EmployeeInfoStep: React.FC<EmployeeInfoStepProps> = ({
  values,
  setFieldValue,
  errors,
  onNext,
  onBack,
}) => {
  const { t } = useTranslation();
  const { postes, employes } = useUserApp();

  const posteOptions =
    postes?.map((poste) => ({
      label: `${poste.titre} (${poste.service?.titre || ""})`,
      value: poste.id,
    })) || [];

  const responsableOptions =
    employes?.map((employe) => ({
      label: `${employe.prenom} ${employe.nom}`,
      value: employe.id,
    })) || [];

  /** Returns the p-invalid class when an error exists for the field. */
  const invalid = (field: string) =>
    errors?.[field] ? "p-invalid" : "";

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">
        {t("employee.step1.title")}
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Informations Personnelles */}
        <Card
          title={t("employee.personal_info")}
          className="h-fit"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.first_name")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <InputText
                value={values.prenom || ""}
                onChange={(e) => setFieldValue("employee.prenom", e.target.value)}
                className={`w-full ${invalid("prenom")}`}
                placeholder={t("employee.enter_first_name")}
              />
              <FieldError error={errors?.prenom} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.last_name")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <InputText
                value={values.nom || ""}
                onChange={(e) => setFieldValue("employee.nom", e.target.value)}
                className={`w-full ${invalid("nom")}`}
                placeholder={t("employee.enter_last_name")}
              />
              <FieldError error={errors?.nom} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.middle_name")}
              </label>
              <InputText
                value={values.postnom || ""}
                onChange={(e) => setFieldValue("employee.postnom", e.target.value)}
                className="w-full"
                placeholder={t("employee.enter_middle_name")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.birth_date")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Calendar
                value={values.date_naissance ? new Date(values.date_naissance) : null}
                onChange={(e) => setFieldValue("employee.date_naissance", e.value)}
                dateFormat="dd/mm/yy"
                className={`w-full ${invalid("date_naissance")}`}
                placeholder={t("employee.select_birth_date")}
                maxDate={new Date()}
                showIcon
              />
              <FieldError error={errors?.date_naissance} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.gender")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Dropdown
                value={values.sexe}
                onChange={(e) => setFieldValue("employee.sexe", e.value)}
                options={SEXE_OPTIONS}
                className={`w-full ${invalid("sexe")}`}
                placeholder={t("employee.select_gender")}
              />
              <FieldError error={errors?.sexe} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.marital_status")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Dropdown
                value={values.statut_matrimonial}
                onChange={(e) => setFieldValue("employee.statut_matrimonial", e.value)}
                options={STATUT_MATRIMONIAL_OPTIONS}
                className={`w-full ${invalid("statut_matrimonial")}`}
                placeholder={t("employee.select_marital_status")}
              />
              <FieldError error={errors?.statut_matrimonial} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.nationality")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <InputText
                value={values.nationalite || ""}
                onChange={(e) => setFieldValue("employee.nationalite", e.target.value)}
                className={`w-full ${invalid("nationalite")}`}
                placeholder={t("employee.enter_nationality")}
              />
              <FieldError error={errors?.nationalite} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.children_count")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <InputNumber
                value={values.nombre_enfants}
                onValueChange={(e) => setFieldValue("employee.nombre_enfants", e.value || 0)}
                className={`w-full ${invalid("nombre_enfants")}`}
                min={0}
                max={20}
              />
              <FieldError error={errors?.nombre_enfants} />
            </div>

            {values.statut_matrimonial === "M" && (
              <div>
                <label className="block text-sm font-medium mb-1">
                  {t("employee.spouse_name")}
                </label>
                <InputText
                  value={values.nom_conjoint || ""}
                  onChange={(e) => setFieldValue("employee.nom_conjoint", e.target.value)}
                  className="w-full"
                  placeholder={t("employee.enter_spouse_name")}
                />
              </div>
            )}
          </div>
        </Card>

        {/* Informations de Contact */}
        <Card
          title={t("employee.contact_info")}
          className="h-fit"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.personal_email")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <InputText
                type="email"
                value={values.email_personnel || ""}
                onChange={(e) => setFieldValue("employee.email_personnel", e.target.value)}
                className={`w-full ${invalid("email_personnel")}`}
                placeholder={t("employee.enter_personal_email")}
              />
              <FieldError error={errors?.email_personnel} />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.professional_email")}
              </label>
              <InputText
                type="email"
                value={values.email_professionnel || ""}
                onChange={(e) => setFieldValue("employee.email_professionnel", e.target.value)}
                className={`w-full ${invalid("email_professionnel")}`}
                placeholder={t("employee.enter_professional_email")}
              />
              <FieldError error={errors?.email_professionnel} />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.personal_phone")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <InputText
                value={values.telephone_personnel || ""}
                onChange={(e) => setFieldValue("employee.telephone_personnel", e.target.value)}
                className={`w-full ${invalid("telephone_personnel")}`}
                placeholder={t("employee.enter_personal_phone")}
              />
              <FieldError error={errors?.telephone_personnel} />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.professional_phone")}
              </label>
              <InputText
                value={values.telephone_professionnel || ""}
                onChange={(e) => setFieldValue("employee.telephone_professionnel", e.target.value)}
                className={`w-full ${invalid("telephone_professionnel")}`}
                placeholder={t("employee.enter_professional_phone")}
              />
              <FieldError error={errors?.telephone_professionnel} />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.address_line1")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <InputText
                value={values.adresse_ligne1 || ""}
                onChange={(e) => setFieldValue("employee.adresse_ligne1", e.target.value)}
                className={`w-full ${invalid("adresse_ligne1")}`}
                placeholder={t("employee.enter_address_line1")}
              />
              <FieldError error={errors?.adresse_ligne1} />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.address_line2")}
              </label>
              <InputText
                value={values.adresse_ligne2 || ""}
                onChange={(e) => setFieldValue("employee.adresse_ligne2", e.target.value)}
                className="w-full"
                placeholder={t("employee.enter_address_line2")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.city")}
              </label>
              <InputText
                value={values.ville || ""}
                onChange={(e) => setFieldValue("employee.ville", e.target.value)}
                className="w-full"
                placeholder={t("employee.enter_city")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.province")}
              </label>
              <InputText
                value={values.province || ""}
                onChange={(e) => setFieldValue("employee.province", e.target.value)}
                className="w-full"
                placeholder={t("employee.enter_province")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.postal_code")}
              </label>
              <InputText
                value={values.code_postal || ""}
                onChange={(e) => setFieldValue("employee.code_postal", e.target.value)}
                className="w-full"
                placeholder={t("employee.enter_postal_code")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.country")}
              </label>
              <InputText
                value={values.pays || ""}
                onChange={(e) => setFieldValue("employee.pays", e.target.value)}
                className="w-full"
                placeholder={t("employee.enter_country")}
              />
            </div>
          </div>
        </Card>

        {/* Informations Financières et Administratives */}
        <Card
          title={t("employee.banking_info")}
          className="h-fit"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.fields.bank")}
              </label>
              <InputText
                value={values.banque || ""}
                onChange={(e) => setFieldValue("employee.banque", e.target.value)}
                className={`w-full ${invalid("banque")}`}
                placeholder={t("employee.enter_bank")}
              />
              <FieldError error={errors?.banque} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.fields.account_number")}
              </label>
              <InputText
                value={values.numero_compte || ""}
                onChange={(e) => setFieldValue("employee.numero_compte", e.target.value)}
                className={`w-full ${invalid("numero_compte")}`}
                placeholder={t("employee.enter_account_number")}
              />
              <FieldError error={errors?.numero_compte} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.fields.inss_number")}
              </label>
              <InputText
                value={values.numero_inss || ""}
                onChange={(e) => setFieldValue("employee.numero_inss", e.target.value)}
                className={`w-full ${invalid("numero_inss")}`}
                placeholder={t("employee.enter_inss_number")}
              />
              <FieldError error={errors?.numero_inss} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                {t("employee.fields.education_level")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <InputText
                value={values.niveau_etude || ""}
                onChange={(e) => setFieldValue("employee.niveau_etude", e.target.value)}
                className={`w-full ${invalid("niveau_etude")}`}
                placeholder={t("employee.enter_education_level")}
              />
              <FieldError error={errors?.niveau_etude} />
            </div>
          </div>
        </Card>

        {/* Informations Professionnelles */}
        <Card
          title={t("employee.professional_info")}
          className="h-fit"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.matricule")}
              </label>
              <InputText
                value={values.matricule || ""}
                onChange={(e) => setFieldValue("employee.matricule", e.target.value)}
                className="w-full"
                placeholder={t("employee.enter_matricule")}
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.position")}
              </label>
              <Dropdown
                value={values.poste_id}
                onChange={(e) => setFieldValue("employee.poste_id", e.value)}
                options={posteOptions}
                className="w-full"
                placeholder={t("employee.select_position")}
                filter
                showClear
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.supervisor")}
              </label>
              <Dropdown
                value={values.responsable_id}
                onChange={(e) => setFieldValue("employee.responsable_id", e.value)}
                options={responsableOptions}
                className="w-full"
                placeholder={t("employee.select_supervisor")}
                filter
                showClear
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium mb-1">
                {t("employee.hire_date")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Calendar
                value={values.date_embauche ? new Date(values.date_embauche) : null}
                onChange={(e) => setFieldValue("employee.date_embauche", e.value)}
                dateFormat="dd/mm/yy"
                className={`w-full ${invalid("date_embauche")}`}
                placeholder={t("employee.select_hire_date")}
                showIcon
              />
              <FieldError error={errors?.date_embauche} />
            </div>
          </div>
        </Card>
      </div>

      {/* Contact d'Urgence */}
      <Card title={t("employee.emergency_contact")} className="h-fit">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              {t("employee.emergency_contact_name")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <InputText
              value={values.nom_contact_urgence || ""}
              onChange={(e) => setFieldValue("employee.nom_contact_urgence", e.target.value)}
              className={`w-full ${invalid("nom_contact_urgence")}`}
              placeholder={t("employee.enter_emergency_contact_name")}
            />
            <FieldError error={errors?.nom_contact_urgence} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              {t("employee.emergency_contact_relationship")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <InputText
              value={values.lien_contact_urgence || ""}
              onChange={(e) => setFieldValue("employee.lien_contact_urgence", e.target.value)}
              className={`w-full ${invalid("lien_contact_urgence")}`}
              placeholder={t("employee.enter_emergency_contact_relationship")}
            />
            <FieldError error={errors?.lien_contact_urgence} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              {t("employee.emer gency_contact_phone")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <InputText
              value={values.telephone_contact_urgence || ""}
              onChange={(e) => setFieldValue("employee.telephone_contact_urgence", e.target.value)}
              className={`w-full ${invalid("telephone_contact_urgence")}`}
              placeholder={t("employee.enter_emergency_contact_phone")}
            />
            <FieldError error={errors?.telephone_contact_urgence} />
          </div>
        </div>
      </Card>

      {/* Biographie */}
      <Card title={t("employee.biography")} className="w-full">
        <div>
          <label className="block text-sm font-medium mb-1">
            {t("employee.biography_description")}
          </label>
          <InputTextarea
            value={values.biographie || ""}
            onChange={(e) => setFieldValue("employee.biographie", e.target.value)}
            className="w-full"
            rows={4}
            placeholder={t("employee.enter_biography")}
          />
        </div>
      </Card>

      {/* Actions */}
      <div className="flex justify-between pt-6 border-t border-border">
        <Button
          type="button"
          label={t("actions.back")}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={onBack}
        />
        <Button
          type="button"
          label={t("actions.next")}
          icon="pi pi-arrow-right"
          iconPos="right"
          onClick={onNext}
        />
      </div>
    </div>
  );
};

export default EmployeeInfoStep;