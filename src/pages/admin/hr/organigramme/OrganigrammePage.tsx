import React, { useMemo, useState } from "react";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { OrganizationChart } from "primereact/organizationchart";
import { InputText } from "primereact/inputtext";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { Avatar } from "primereact/avatar";
import { Tag } from "primereact/tag";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import AccessDenied from "@/common/AccessDenied";
import EmptyState from "@/common/EmptyState";
import ErrorState from "@/common/ErrorState";
import TableSkeleton from "@/common/TableSkeleton";
import { useEmployes } from "@/hooks/useUserApp";
import { useRBAC } from "@/hooks/useRBAC";
import type { Employe } from "@/types/user_app";
import { getStatusSeverity } from "@/utils/formatters";

type OrgNode = {
  key: string;
  label?: string;
  expanded?: boolean;
  className?: string;
  children?: OrgNode[];
  employe: Employe;
};

function buildTree(employes: Employe[]): OrgNode[] {
  const byId = new Map<number, OrgNode>();
  employes.forEach((e) => {
    byId.set(e.id, {
      key: String(e.id),
      expanded: true,
      children: [],
      employe: e,
    });
  });

  const roots: OrgNode[] = [];
  employes.forEach((e) => {
    const node = byId.get(e.id)!;
    const parent =
      e.responsable_id != null ? byId.get(e.responsable_id) : undefined;
    if (parent && parent !== node) {
      parent.children!.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortFn = (a: OrgNode, b: OrgNode) =>
    `${a.employe.nom} ${a.employe.prenom}`.localeCompare(
      `${b.employe.nom} ${b.employe.prenom}`,
    );
  const sortRec = (nodes: OrgNode[]) => {
    nodes.sort(sortFn);
    nodes.forEach((n) => n.children && sortRec(n.children));
  };
  sortRec(roots);
  return roots;
}

function getPosteTitle(employe: Employe): string | undefined {
  const poste = employe.poste as (Employe["poste"] & { titre?: string }) | undefined;
  return poste?.titre;
}

function getServiceTitle(employe: Employe): string | undefined {
  return employe.poste?.service?.titre;
}

function pruneTree(nodes: OrgNode[], search: string): OrgNode[] {
  if (!search) return nodes;
  const needle = search.toLowerCase();
  const match = (e: Employe) =>
    [
      e.prenom,
      e.nom,
      e.postnom,
      e.matricule,
      e.email_professionnel,
      e.email_personnel,
      getPosteTitle(e),
    ]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(needle));

  const walk = (input: OrgNode[]): OrgNode[] => {
    const out: OrgNode[] = [];
    for (const n of input) {
      const keptChildren = n.children ? walk(n.children) : [];
      if (match(n.employe) || keptChildren.length > 0) {
        out.push({ ...n, children: keptChildren, expanded: true });
      }
    }
    return out;
  };
  return walk(nodes);
}

const EmployeeNode: React.FC<{ employe: Employe; onOpen: () => void }> = ({
  employe,
  onOpen,
}) => {
  const initials =
    `${(employe.prenom || "").charAt(0)}${(employe.nom || "").charAt(0)}`.toUpperCase() ||
    "?";
  const title = getPosteTitle(employe);
  const service = getServiceTitle(employe);
  const statusValue = employe.statut_emploi ?? "ACTIVE";

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-w-[14rem] max-w-[18rem] flex-col items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-center shadow-sm transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
    >
      <Avatar
        label={initials}
        shape="circle"
        className="bg-primary text-primary-foreground"
        size="large"
      />
      <div className="w-full">
        <div className="truncate text-sm font-semibold text-foreground">
          {employe.prenom} {employe.nom}
        </div>
        {title ? (
          <div className="truncate text-xs text-muted-foreground">{title}</div>
        ) : null}
        {service ? (
          <div className="truncate text-xs text-muted-foreground/80">
            {service}
          </div>
        ) : null}
      </div>
      <Tag
        value={statusValue}
        severity={getStatusSeverity(statusValue)}
        className="text-[10px] uppercase tracking-wide"
      />
    </button>
  );
};

const OrganigrammePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();
  const canView = hasPermission("employee", "read");

  const [search, setSearch] = useState("");

  const { employes, isLoading, error, refetch } = useEmployes({
    no_pagination: true,
    expand: "poste,poste.service,responsable",
  });

  const tree = useMemo(() => buildTree(employes as Employe[]), [employes]);
  const filteredTree = useMemo(
    () => pruneTree(tree, search.trim()),
    [tree, search],
  );

  if (!canView) {
    return (
      <AccessDenied
        description={t(
          "errors.no_permission_view_employees",
          "Vous n'avez pas la permission de consulter les employés.",
        )}
      />
    );
  }

  return (
    <div className="space-y-4 p-4">
      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              {t("organigramme.title", "Organigramme")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t(
                "organigramme.subtitle",
                "Visualisation hiérarchique des employés par responsable.",
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <IconField iconPosition="left" className="w-full md:w-80">
              <InputIcon className="pi pi-search" />
              <InputText
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t(
                  "organigramme.search_placeholder",
                  "Rechercher un employé, un poste…",
                )}
                className="w-full"
              />
            </IconField>
            <Button
              icon="pi pi-refresh"
              onClick={() => refetch()}
              severity="secondary"
              outlined
              aria-label={t("common.refresh", "Rafraîchir")}
            />
          </div>
        </div>
      </Card>

      {isLoading ? (
        <Card>
          <TableSkeleton rows={6} columns={3} />
        </Card>
      ) : error ? (
        <Card>
          <ErrorState
            detail={(error as Error).message}
            onRetry={() => refetch()}
          />
        </Card>
      ) : filteredTree.length === 0 ? (
        <Card>
          <EmptyState
            icon="pi pi-sitemap"
            title={
              search
                ? t("organigramme.empty_search", "Aucun résultat")
                : t("organigramme.empty", "Aucun employé à afficher")
            }
            description={
              search
                ? t(
                    "organigramme.empty_search_hint",
                    "Essayez un autre terme de recherche.",
                  )
                : t(
                    "organigramme.empty_hint",
                    "Ajoutez des employés et définissez leur responsable pour construire l'organigramme.",
                  )
            }
          />
        </Card>
      ) : (
        <Card>
          <div className="overflow-auto">
            <OrganizationChart
              value={filteredTree}
              nodeTemplate={(node) => {
                const n = node as unknown as OrgNode;
                return (
                  <EmployeeNode
                    employe={n.employe}
                    onOpen={() =>
                      navigate(`/hr/employees/${n.employe.id}`)
                    }
                  />
                );
              }}
            />
          </div>
        </Card>
      )}
    </div>
  );
};

export default OrganigrammePage;
