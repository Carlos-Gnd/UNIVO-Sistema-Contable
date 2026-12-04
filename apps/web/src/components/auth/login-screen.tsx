import { useState, type FormEvent } from "react";
import { ArrowUpRight, Eye, EyeOff, LoaderCircle, Users } from "lucide-react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { mensajeDeAcceso } from "@/components/auth/error-acceso";
import { validateEmail } from "@/components/auth/email-validation";
import { BOTON_ACCESO, CAMPO_ACCESO } from "./estilos";
import { PanelDemo, type DemoLabels } from "./panel-demo";
import type { RolDemo } from "@contable/shared";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export type LoginScreenLabels = {
  brand: string;
  tagline: string;
  supportingText: string;
  contextLine: string;
  title: string;
  description: string;
  email: string;
  emailPlaceholder: string;
  emailRequired: string;
  emailMissingAt: string;
  emailMissingEnding: string;
  emailInvalid: string;
  password: string;
  passwordPlaceholder: string;
  passwordRequired: string;
  forgotPassword: string;
  showPassword: string;
  hidePassword: string;
  submit: string;
  submitting: string;
  submitError: string;
  /** Texto del separador entre el acceso con cuenta y las otras formas de entrar */
  or?: string;
  /** Texto del enlace a la presentación pública del sistema */
  about?: string;
  /** Si se define, el login ofrece entrar a la demostración con un rol */
  demo?: DemoLabels;
};

type LoginScreenProps = {
  labels: LoginScreenLabels;
  recoveryHref?: string;
  isSubmitting?: boolean;
  errorMessage?: string;
  onSubmit?: (credentials: { email: string; password: string }) => void | Promise<void>;
  onDemo?: (rol: RolDemo) => void | Promise<void>;
  /** Abre directamente la elección de usuario demo (enlace «Iniciar usuarios demo» de la presentación) */
  abrirDemoAlInicio?: boolean;
};

function LoginScreen({
  labels,
  recoveryHref = "/recuperar",
  isSubmitting = false,
  errorMessage,
  onSubmit,
  onDemo,
  abrirDemoAlInicio = false,
}: LoginScreenProps) {
  const [demoAbierto, setDemoAbierto] = useState(abrirDemoAlInicio);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [localSubmitting, setLocalSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  const emailMessages = {
    required: labels.emailRequired,
    missingAt: labels.emailMissingAt,
    missingEnding: labels.emailMissingEnding,
    invalid: labels.emailInvalid,
  };
  const emailError = emailTouched || submitAttempted ? validateEmail(email, emailMessages) : undefined;
  const passwordError =
    passwordTouched || submitAttempted
      ? password.length === 0
        ? labels.passwordRequired
        : undefined
      : undefined;
  const submitting = isSubmitting || localSubmitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitAttempted(true);
    setEmailTouched(true);
    setPasswordTouched(true);
    setSubmitError(undefined);

    if (validateEmail(email, emailMessages) || password.length === 0 || !onSubmit) return;

    setLocalSubmitting(true);
    try {
      await onSubmit({ email: email.trim(), password });
    } catch (error) {
      setSubmitError(mensajeDeAcceso(error, labels.submitError));
    } finally {
      setLocalSubmitting(false);
    }
  }

  return (
    <AuthLayout branding={labels}>
      {demoAbierto && labels.demo && onDemo ? (
        <PanelDemo labels={labels.demo} onBack={() => setDemoAbierto(false)} onSelect={onDemo} />
      ) : (
        <div className="space-y-10">
          <div className="space-y-2">
            <h1 className="text-[40px]! leading-tight! font-normal! tracking-tight text-foreground">
              {labels.title}
            </h1>
            <p className="text-base leading-7 text-muted-foreground sm:text-lg">{labels.description}</p>
          </div>

          <form className="space-y-5" noValidate onSubmit={handleSubmit}>
            <Field className="gap-1.5" data-invalid={Boolean(emailError)}>
              <FieldLabel className="text-[15px] font-semibold" htmlFor="login-email">
                {labels.email}
              </FieldLabel>
              <Input
                aria-describedby={emailError ? "login-email-error" : undefined}
                aria-invalid={Boolean(emailError)}
                autoComplete="email"
                autoFocus
                className={CAMPO_ACCESO}
                id="login-email"
                name="email"
                onBlur={() => setEmailTouched(true)}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={labels.emailPlaceholder}
                type="email"
                value={email}
              />
              {emailError && <FieldError id="login-email-error">{emailError}</FieldError>}
            </Field>

            <Field className="gap-1.5" data-invalid={Boolean(passwordError)}>
              <FieldLabel className="text-[15px] font-semibold" htmlFor="login-password">
                {labels.password}
              </FieldLabel>
              <div className="relative">
                <Input
                  aria-describedby={passwordError ? "login-password-error" : undefined}
                  aria-invalid={Boolean(passwordError)}
                  autoComplete="current-password"
                  className={`${CAMPO_ACCESO} pr-14`}
                  id="login-password"
                  name="password"
                  onBlur={() => setPasswordTouched(true)}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={labels.passwordPlaceholder}
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <Button
                  aria-label={showPassword ? labels.hidePassword : labels.showPassword}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword((current) => !current)}
                  size="icon"
                  type="button"
                  variant="ghost"
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </Button>
              </div>
              {passwordError && <FieldError id="login-password-error">{passwordError}</FieldError>}
            </Field>

            <div className="flex justify-end">
              <a
                className="text-base text-muted-foreground underline decoration-input underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                href={recoveryHref}
              >
                {labels.forgotPassword}
              </a>
            </div>

            {(submitError ?? errorMessage) && (
              <p aria-live="polite" className="text-sm text-destructive" role="alert">
                {submitError ?? errorMessage}
              </p>
            )}

            <Button className={BOTON_ACCESO} disabled={submitting} type="submit">
              {submitting && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              {submitting ? labels.submitting : labels.submit}
            </Button>
          </form>

          {(labels.demo && onDemo) || labels.about ? (
            <div className="space-y-5">
              <div aria-hidden className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                {labels.or && <span>{labels.or}</span>}
                <span className="h-px flex-1 bg-border" />
              </div>

              {labels.demo && onDemo && (
                <Button
                  className="h-12 w-full gap-2.5 rounded-full text-[15px] font-medium"
                  onClick={() => setDemoAbierto(true)}
                  type="button"
                  variant="outline"
                >
                  <Users aria-hidden className="size-4" />
                  {labels.demo.open}
                </Button>
              )}

              {labels.about && (
                <a
                  href="/sistema"
                  className="flex items-center justify-center gap-1.5 text-[15px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {labels.about}
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              )}
            </div>
          ) : null}
        </div>
      )}
    </AuthLayout>
  );
}

export { LoginScreen };
